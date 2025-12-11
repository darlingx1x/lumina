// Интеллектуальный движок рекомендаций по размещению освещения

import { 
  Vector3, 
  LightSource, 
  RoomConfig, 
  FurnitureItem,
  LightType,
  RoomType,
  FurnitureType,
  LIGHTING_STANDARDS,
  LAMP_EFFICIENCY,
  LightingRecommendation
} from '../types';
import { 
  LightPlacementAlgorithm,
  LightingRequirements 
} from '../types/calculations';
import { 
  calculateLightingRequirements,
  calculateCumulativeIlluminance,
  generateHeatmapGrid,
  isPositionInRoom
} from './lighting';

// Интерфейс для рекомендации размещения света
export interface LightPlacementRecommendation {
  position: Vector3;
  lightType: LightType;
  intensity: number; // люмены
  power: number; // Ватты
  temperature: number; // Кельвины
  score: number; // 0-100, качество размещения
  reasoning: string[];
  priority: 'low' | 'medium' | 'high';
  estimatedCost: number;
  coverage: {
    workAreas: number; // процент покрытия рабочих зон
    uniformity: number; // коэффициент равномерности
    efficiency: number; // энергоэффективность
  };
}

// Зоны активности в зависимости от типа помещения
const ACTIVITY_ZONES = {
  [RoomType.LIVING]: [
    { type: 'seating', priority: 'high', minLux: 150 },
    { type: 'reading', priority: 'high', minLux: 300 },
    { type: 'general', priority: 'medium', minLux: 100 }
  ],
  [RoomType.OFFICE]: [
    { type: 'desk_work', priority: 'high', minLux: 500 },
    { type: 'computer', priority: 'high', minLux: 300 },
    { type: 'meeting', priority: 'medium', minLux: 300 }
  ],
  [RoomType.BEDROOM]: [
    { type: 'bed', priority: 'medium', minLux: 100 },
    { type: 'dressing', priority: 'high', minLux: 300 },
    { type: 'reading', priority: 'high', minLux: 300 }
  ],
  [RoomType.KITCHEN]: [
    { type: 'cooking', priority: 'high', minLux: 500 },
    { type: 'prep', priority: 'high', minLux: 750 },
    { type: 'dining', priority: 'medium', minLux: 200 }
  ],
  [RoomType.BATHROOM]: [
    { type: 'mirror', priority: 'high', minLux: 500 },
    { type: 'shower', priority: 'medium', minLux: 200 },
    { type: 'general', priority: 'medium', minLux: 150 }
  ]
};

/**
 * Определение рабочих зон на основе мебели
 */
function identifyWorkAreas(furniture: FurnitureItem[], room: RoomConfig): Array<{
  center: Vector3;
  type: string;
  priority: 'low' | 'medium' | 'high';
  requiredLux: number;
  radius: number;
}> {
  const workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }> = [];

  // Анализируем каждый предмет мебели
  for (const item of furniture) {
    let workArea: any = null;

    switch (item.type) {
      case FurnitureType.DESK:
        workArea = {
          center: {
            x: item.position.x,
            y: 0.8, // высота рабочей поверхности
            z: item.position.z
          },
          type: 'desk_work',
          priority: 'high' as const,
          requiredLux: room.roomType === RoomType.OFFICE ? 500 : 300,
          radius: 1.5
        };
        break;

      case FurnitureType.SOFA:
        workArea = {
          center: {
            x: item.position.x,
            y: 0.4, // высота сидения
            z: item.position.z
          },
          type: 'seating',
          priority: 'medium' as const,
          requiredLux: 150,
          radius: 2.0
        };
        break;

      case FurnitureType.TABLE:
        workArea = {
          center: {
            x: item.position.x,
            y: 0.75, // высота стола
            z: item.position.z
          },
          type: room.roomType === RoomType.KITCHEN ? 'dining' : 'table_work',
          priority: 'medium' as const,
          requiredLux: room.roomType === RoomType.KITCHEN ? 300 : 200,
          radius: 1.8
        };
        break;

      case FurnitureType.BOOKSHELF:
        workArea = {
          center: {
            x: item.position.x,
            y: 1.5, // средняя высота полок
            z: item.position.z
          },
          type: 'reading',
          priority: 'medium' as const,
          requiredLux: 300,
          radius: 1.0
        };
        break;
    }

    if (workArea) {
      workAreas.push(workArea);
    }
  }

  // Добавляем общие зоны если нет специфической мебели
  if (workAreas.length === 0) {
    // Центральная зона помещения
    workAreas.push({
      center: {
        x: room.dimensions.length / 2,
        y: 0.8,
        z: room.dimensions.width / 2
      },
      type: 'general',
      priority: 'medium',
      requiredLux: LIGHTING_STANDARDS[room.roomType]?.optimalLux || 200,
      radius: Math.min(room.dimensions.length, room.dimensions.width) / 3
    });
  }

  return workAreas;
}

/**
 * Расчет оптимальных позиций для размещения света
 */
function calculateOptimalPositions(
  room: RoomConfig,
  furniture: FurnitureItem[],
  workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }>
): Vector3[] {
  const positions: Vector3[] = [];
  const minDistanceFromWalls = 0.5; // минимальное расстояние от стен
  const minDistanceBetweenLights = 1.5; // минимальное расстояние между светильниками

  // Для каждой рабочей зоны находим оптимальную позицию света
  for (const workArea of workAreas) {
    // Позиция прямо над рабочей зоной
    const directOverhead: Vector3 = {
      x: workArea.center.x,
      y: room.dimensions.height - 0.3, // немного ниже потолка
      z: workArea.center.z
    };

    // Проверяем, не мешает ли мебель
    const isClearOverhead = !furniture.some(item => {
      const distance = Math.sqrt(
        Math.pow(item.position.x - directOverhead.x, 2) +
        Math.pow(item.position.z - directOverhead.z, 2)
      );
      return distance < 0.8 && item.dimensions.height > 2.0;
    });

    if (isClearOverhead && isPositionInRoom(directOverhead, room)) {
      // Проверяем расстояние от других источников света
      const tooClose = positions.some(pos => {
        const distance = Math.sqrt(
          Math.pow(pos.x - directOverhead.x, 2) +
          Math.pow(pos.z - directOverhead.z, 2)
        );
        return distance < minDistanceBetweenLights;
      });

      if (!tooClose) {
        positions.push(directOverhead);
        continue;
      }
    }

    // Если прямо над зоной нельзя, ищем альтернативные позиции
    const alternatives = [
      { x: workArea.center.x + 1, y: room.dimensions.height - 0.3, z: workArea.center.z },
      { x: workArea.center.x - 1, y: room.dimensions.height - 0.3, z: workArea.center.z },
      { x: workArea.center.x, y: room.dimensions.height - 0.3, z: workArea.center.z + 1 },
      { x: workArea.center.x, y: room.dimensions.height - 0.3, z: workArea.center.z - 1 }
    ];

    for (const alt of alternatives) {
      if (isPositionInRoom(alt, room)) {
        const tooClose = positions.some(pos => {
          const distance = Math.sqrt(
            Math.pow(pos.x - alt.x, 2) +
            Math.pow(pos.z - alt.z, 2)
          );
          return distance < minDistanceBetweenLights;
        });

        if (!tooClose) {
          positions.push(alt);
          break;
        }
      }
    }
  }

  // Добавляем общее освещение если нужно
  if (positions.length === 0 || room.dimensions.length * room.dimensions.width > 20) {
    // Центральное освещение
    const centerPosition: Vector3 = {
      x: room.dimensions.length / 2,
      y: room.dimensions.height - 0.3,
      z: room.dimensions.width / 2
    };

    if (isPositionInRoom(centerPosition, room)) {
      positions.push(centerPosition);
    }
  }

  return positions;
}

/**
 * Расчет оптимальной интенсивности для позиции
 */
function calculateOptimalIntensity(
  position: Vector3,
  workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }>,
  room: RoomConfig
): number {
  let maxRequiredLux = 0;
  let totalCoverage = 0;

  // Находим максимальные требования к освещенности в зоне покрытия
  for (const workArea of workAreas) {
    const distance = Math.sqrt(
      Math.pow(position.x - workArea.center.x, 2) +
      Math.pow(position.z - workArea.center.z, 2)
    );

    if (distance <= workArea.radius + 1) { // +1 метр запас
      maxRequiredLux = Math.max(maxRequiredLux, workArea.requiredLux);
      totalCoverage += workArea.radius;
    }
  }

  // Если нет специфических требований, используем стандарт для типа помещения
  if (maxRequiredLux === 0) {
    maxRequiredLux = LIGHTING_STANDARDS[room.roomType]?.optimalLux || 200;
  }

  // Увеличиваем требования для офисных помещений с рабочими зонами
  if (room.roomType === RoomType.OFFICE && workAreas.some(area => area.type === 'desk_work')) {
    maxRequiredLux = Math.max(maxRequiredLux, 500);
  }

  // Рассчитываем необходимую интенсивность с учетом расстояния и отражения стен
  const averageDistance = 2.5; // средняя высота освещения
  const wallReflectance = room.wallLRV / 100;
  const utilizationFactor = 0.4 + (wallReflectance * 0.3);

  // Формула: Люмены = (Люкс × Площадь) / Коэффициент_использования
  const coverageArea = Math.PI * Math.pow(averageDistance, 2); // примерная зона покрытия
  const requiredLumens = (maxRequiredLux * coverageArea) / utilizationFactor;

  return Math.round(Math.max(800, Math.min(requiredLumens, 3000))); // ограничиваем разумными пределами
}

/**
 * Определение оптимального типа светильника
 */
function determineOptimalLightType(
  position: Vector3,
  workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }>,
  room: RoomConfig
): LightType {
  // Анализируем близлежащие рабочие зоны
  const nearbyWorkAreas = workAreas.filter(workArea => {
    const distance = Math.sqrt(
      Math.pow(position.x - workArea.center.x, 2) +
      Math.pow(position.z - workArea.center.z, 2)
    );
    return distance <= 2;
  });

  // Если есть высокоприоритетные рабочие зоны, используем направленное освещение
  const hasHighPriorityWork = nearbyWorkAreas.some(area => 
    area.priority === 'high' && (area.type === 'desk_work' || area.type === 'cooking')
  );

  if (hasHighPriorityWork) {
    return LightType.PENDANT; // подвесной направленный свет
  }

  // Для общего освещения используем потолочные светильники
  if (position.y > room.dimensions.height - 0.5) {
    return LightType.CEILING;
  }

  // По умолчанию потолочное освещение
  return LightType.CEILING;
}

/**
 * Расчет цветовой температуры
 */
function calculateOptimalTemperature(
  workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }>,
  room: RoomConfig
): number {
  const standards = LIGHTING_STANDARDS[room.roomType];
  if (!standards) return 3000;

  // Анализируем типы активности
  const hasDetailedWork = workAreas.some(area => 
    area.type === 'desk_work' || area.type === 'cooking' || area.type === 'reading'
  );

  const hasRelaxation = workAreas.some(area => 
    area.type === 'seating' || area.type === 'bed'
  );

  // Для детальной работы - более холодный свет
  if (hasDetailedWork && !hasRelaxation) {
    return Math.max(standards.recommendedTemperature, 4000);
  }

  // Для отдыха - более теплый свет
  if (hasRelaxation && !hasDetailedWork) {
    return Math.min(standards.recommendedTemperature, 3000);
  }

  // Смешанное использование - стандартная температура
  return standards.recommendedTemperature;
}

/**
 * Оценка качества размещения света
 */
function scorePosition(
  position: Vector3,
  intensity: number,
  workAreas: Array<{
    center: Vector3;
    type: string;
    priority: 'low' | 'medium' | 'high';
    requiredLux: number;
    radius: number;
  }>,
  room: RoomConfig,
  furniture: FurnitureItem[]
): { score: number; reasoning: string[] } {
  let score = 50; // базовый балл
  const reasoning: string[] = [];

  // Проверяем покрытие рабочих зон
  let coveredHighPriority = 0;
  let totalHighPriority = 0;

  for (const workArea of workAreas) {
    if (workArea.priority === 'high') {
      totalHighPriority++;
      
      const distance = Math.sqrt(
        Math.pow(position.x - workArea.center.x, 2) +
        Math.pow(position.z - workArea.center.z, 2)
      );

      // Рассчитываем ожидаемую освещенность в рабочей зоне
      const expectedIlluminance = intensity / (4 * Math.PI * Math.pow(distance + 0.1, 2));
      
      if (expectedIlluminance >= workArea.requiredLux * 0.8) {
        coveredHighPriority++;
        score += 20;
        reasoning.push(`✅ Обеспечивает достаточное освещение для ${workArea.type}`);
      } else if (expectedIlluminance >= workArea.requiredLux * 0.5) {
        score += 10;
        reasoning.push(`⚠️ Частично освещает ${workArea.type}`);
      } else {
        score -= 10;
        reasoning.push(`❌ Недостаточное освещение для ${workArea.type}`);
      }
    }
  }

  // Бонус за полное покрытие приоритетных зон
  if (totalHighPriority > 0 && coveredHighPriority === totalHighPriority) {
    score += 15;
    reasoning.push('🎯 Покрывает все приоритетные рабочие зоны');
  }

  // Проверяем расстояние от стен
  const distanceFromWalls = Math.min(
    position.x,
    room.dimensions.length - position.x,
    position.z,
    room.dimensions.width - position.z
  );

  if (distanceFromWalls >= 0.5) {
    score += 10;
    reasoning.push('📏 Оптимальное расстояние от стен');
  } else {
    score -= 5;
    reasoning.push('⚠️ Слишком близко к стене');
  }

  // Проверяем конфликты с мебелью
  const furnitureConflicts = furniture.filter(item => {
    const distance = Math.sqrt(
      Math.pow(item.position.x - position.x, 2) +
      Math.pow(item.position.z - position.z, 2)
    );
    return distance < 0.5 && item.dimensions.height > position.y - 0.5;
  });

  if (furnitureConflicts.length === 0) {
    score += 10;
    reasoning.push('🪑 Не конфликтует с мебелью');
  } else {
    score -= 15;
    reasoning.push('❌ Конфликт с размещением мебели');
  }

  // Проверяем энергоэффективность
  const powerEstimate = intensity / LAMP_EFFICIENCY.LED;
  if (powerEstimate <= 15) {
    score += 10;
    reasoning.push('⚡ Энергоэффективное решение');
  } else if (powerEstimate <= 25) {
    score += 5;
    reasoning.push('⚡ Умеренное энергопотребление');
  } else {
    score -= 5;
    reasoning.push('⚠️ Высокое энергопотребление');
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    reasoning
  };
}

/**
 * Главная функция генерации рекомендаций по размещению освещения
 */
export function generateLightingRecommendations(
  room: RoomConfig,
  furniture: FurnitureItem[],
  existingLights: LightSource[] = []
): LightPlacementRecommendation[] {
  // Определяем рабочие зоны
  const workAreas = identifyWorkAreas(furniture, room);
  
  // Рассчитываем оптимальные позиции
  const optimalPositions = calculateOptimalPositions(room, furniture, workAreas);
  
  const recommendations: LightPlacementRecommendation[] = [];

  for (const position of optimalPositions) {
    // Проверяем, нет ли уже света рядом
    const hasNearbyLight = existingLights.some(light => {
      const distance = Math.sqrt(
        Math.pow(light.position.x - position.x, 2) +
        Math.pow(light.position.z - position.z, 2)
      );
      return distance < 1.5;
    });

    if (hasNearbyLight) continue;

    // Рассчитываем параметры света
    const intensity = calculateOptimalIntensity(position, workAreas, room);
    const lightType = determineOptimalLightType(position, workAreas, room);
    const temperature = calculateOptimalTemperature(workAreas, room);
    const power = Math.round(intensity / LAMP_EFFICIENCY.LED);

    // Оцениваем качество размещения
    const evaluation = scorePosition(position, intensity, workAreas, room, furniture);

    // Определяем приоритет
    let priority: 'low' | 'medium' | 'high' = 'medium';
    if (evaluation.score >= 80) priority = 'high';
    else if (evaluation.score < 60) priority = 'low';

    // Оцениваем стоимость
    const estimatedCost = power <= 10 ? 25 : power <= 20 ? 40 : 60;

    // Рассчитываем покрытие
    const coverage = {
      workAreas: Math.min(100, (workAreas.length > 0 ? 
        workAreas.filter(area => {
          const distance = Math.sqrt(
            Math.pow(position.x - area.center.x, 2) +
            Math.pow(position.z - area.center.z, 2)
          );
          return distance <= area.radius + 1;
        }).length / workAreas.length * 100 : 100)),
      uniformity: Math.max(60, 100 - Math.abs(evaluation.score - 75)),
      efficiency: Math.max(70, 100 - (power - 10) * 2)
    };

    recommendations.push({
      position,
      lightType,
      intensity,
      power,
      temperature,
      score: evaluation.score,
      reasoning: evaluation.reasoning,
      priority,
      estimatedCost,
      coverage
    });
  }

  // Сортируем по качеству
  return recommendations.sort((a, b) => b.score - a.score);
}

/**
 * Генерация текстовых рекомендаций для UI
 */
export function generateTextualRecommendations(
  room: RoomConfig,
  furniture: FurnitureItem[],
  existingLights: LightSource[]
): LightingRecommendation[] {
  const placementRecommendations = generateLightingRecommendations(room, furniture, existingLights);
  const textualRecommendations: LightingRecommendation[] = [];

  // Анализируем текущую ситуацию
  const requirements = calculateLightingRequirements(room);
  const currentLumens = existingLights.reduce((sum, light) => 
    light.isActive ? sum + light.intensity : sum, 0
  );

  // Рекомендация по общему уровню освещения
  if (currentLumens < requirements.requiredLumens * 0.8) {
    textualRecommendations.push({
      id: 'insufficient_lighting',
      type: 'intensity',
      title: 'Недостаточное освещение',
      description: `Текущий уровень освещения (${Math.round(currentLumens)} лм) ниже рекомендуемого (${requirements.requiredLumens} лм). Добавьте дополнительные источники света.`,
      suggestedLights: placementRecommendations.slice(0, 2).map(rec => ({
        type: rec.lightType,
        position: rec.position,
        intensity: rec.intensity,
        temperature: rec.temperature,
        power: rec.power,
        efficiency: LAMP_EFFICIENCY.LED,
        isActive: true,
        color: '#ffffff'
      })),
      priority: 'high'
    });
  }

  // Рекомендации по размещению
  if (placementRecommendations.length > 0) {
    const bestRecommendation = placementRecommendations[0];
    
    textualRecommendations.push({
      id: 'optimal_placement',
      type: 'placement',
      title: 'Оптимальное размещение света',
      description: `Рекомендуется разместить ${bestRecommendation.lightType === LightType.CEILING ? 'потолочный светильник' : 'подвесной светильник'} в позиции (${Math.round(bestRecommendation.position.x)}м, ${Math.round(bestRecommendation.position.z)}м). ${bestRecommendation.reasoning[0] || ''}`,
      suggestedLights: [{
        type: bestRecommendation.lightType,
        position: bestRecommendation.position,
        intensity: bestRecommendation.intensity,
        temperature: bestRecommendation.temperature,
        power: bestRecommendation.power,
        efficiency: LAMP_EFFICIENCY.LED,
        isActive: true,
        color: '#ffffff'
      }],
      priority: bestRecommendation.priority,
      estimatedCost: bestRecommendation.estimatedCost
    });
  }

  // Рекомендация по цветовой температуре
  const workAreas = identifyWorkAreas(furniture, room);
  const optimalTemp = calculateOptimalTemperature(workAreas, room);
  const currentAvgTemp = existingLights.length > 0 ? 
    existingLights.reduce((sum, light) => sum + light.temperature, 0) / existingLights.length : 0;

  if (Math.abs(currentAvgTemp - optimalTemp) > 500) {
    textualRecommendations.push({
      id: 'color_temperature',
      type: 'temperature',
      title: 'Оптимизация цветовой температуры',
      description: `Для данного типа помещения рекомендуется цветовая температура ${optimalTemp}K. ${optimalTemp >= 4000 ? 'Более холодный свет улучшит концентрацию.' : 'Более теплый свет создаст уютную атмосферу.'}`,
      suggestedLights: [],
      priority: 'medium'
    });
  }

  return textualRecommendations;
}

/**
 * Быстрая оценка текущего освещения
 */
export function evaluateCurrentLighting(
  room: RoomConfig,
  furniture: FurnitureItem[],
  lights: LightSource[]
): {
  score: number;
  issues: string[];
  strengths: string[];
  quickFixes: string[];
} {
  const issues: string[] = [];
  const strengths: string[] = [];
  const quickFixes: string[] = [];
  let score = 70; // базовый балл

  const requirements = calculateLightingRequirements(room);
  const currentLumens = lights.reduce((sum, light) => 
    light.isActive ? sum + light.intensity : sum, 0
  );

  // Проверяем общий уровень освещения
  if (currentLumens < requirements.requiredLumens * 0.7) {
    score -= 20;
    issues.push('Недостаточный общий уровень освещения');
    quickFixes.push('Добавьте дополнительные источники света');
  } else if (currentLumens >= requirements.requiredLumens * 0.9) {
    score += 20; // Увеличиваем бонус за хорошее освещение
    strengths.push('Достаточный уровень общего освещения');
  } else if (currentLumens >= requirements.requiredLumens * 0.8) {
    score += 10;
    strengths.push('Приемлемый уровень общего освещения');
  }

  // Проверяем рабочие зоны
  const workAreas = identifyWorkAreas(furniture, room);
  let coveredWorkAreas = 0;

  for (const workArea of workAreas) {
    const illuminance = calculateCumulativeIlluminance(lights, workArea.center);
    
    if (illuminance.illuminance >= workArea.requiredLux * 0.8) {
      coveredWorkAreas++;
    } else {
      issues.push(`Недостаточное освещение в зоне ${workArea.type}`);
      quickFixes.push(`Добавьте направленный свет над зоной ${workArea.type}`);
    }
  }

  if (workAreas.length > 0) {
    const coverage = coveredWorkAreas / workAreas.length;
    score += (coverage - 0.5) * 40; // от -20 до +20 баллов
    
    if (coverage >= 0.8) {
      strengths.push('Хорошее покрытие рабочих зон');
    }
  }

  // Проверяем энергоэффективность
  const totalPower = lights.reduce((sum, light) => sum + light.power, 0);
  const efficiency = currentLumens / Math.max(totalPower, 1);
  
  if (efficiency >= 80) {
    score += 10;
    strengths.push('Высокая энергоэффективность');
  } else if (efficiency < 50) {
    score -= 10;
    issues.push('Низкая энергоэффективность');
    quickFixes.push('Замените лампы на LED');
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    issues,
    strengths,
    quickFixes
  };
}