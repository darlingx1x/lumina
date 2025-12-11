// Система анализа теней и рабочих зон

import { 
  Vector3, 
  LightSource, 
  FurnitureItem, 
  FurnitureType, 
  ShadowWarning,
  RoomConfig 
} from '../types';
import { 
  ShadowAnalysis,
  IlluminanceCalculation 
} from '../types/calculations';
import { Vector3Utils, GeometryUtils } from './utils';
import { calculateInverseSquareLaw, calculateCumulativeIlluminance } from './lighting';

/**
 * Анализ рабочих зон для мебели
 */
export function analyzeWorkAreas(furniture: FurnitureItem[]): Array<{
  furnitureId: string;
  workAreas: Vector3[];
  userPosition: Vector3;
  facingDirection: Vector3;
}> {
  const workAreaAnalysis: Array<{
    furnitureId: string;
    workAreas: Vector3[];
    userPosition: Vector3;
    facingDirection: Vector3;
  }> = [];

  for (const item of furniture) {
    if (item.type === FurnitureType.DESK) {
      // Для стола определяем рабочую зону и позицию пользователя
      const workAreas = getWorkAreasForDesk(item);
      const userPosition = getUserPositionForDesk(item);
      const facingDirection = getFacingDirectionForDesk(item);
      
      workAreaAnalysis.push({
        furnitureId: item.id,
        workAreas,
        userPosition,
        facingDirection
      });
    }
    // Можно добавить анализ для других типов мебели
  }

  return workAreaAnalysis;
}

/**
 * Получение рабочих зон для стола
 */
function getWorkAreasForDesk(desk: FurnitureItem): Vector3[] {
  const workAreas: Vector3[] = [];
  
  // Рабочая поверхность стола (на высоте столешницы)
  const tableHeight = desk.dimensions.height;
  const halfWidth = desk.dimensions.width / 2;
  const halfDepth = desk.dimensions.depth / 2;
  
  // Создаем сетку точек на поверхности стола
  const gridResolution = 0.2; // 20см между точками
  
  for (let x = -halfWidth; x <= halfWidth; x += gridResolution) {
    for (let z = -halfDepth; z <= halfDepth; z += gridResolution) {
      workAreas.push({
        x: desk.position.x + x,
        y: desk.position.y + tableHeight,
        z: desk.position.z + z
      });
    }
  }
  
  return workAreas;
}

/**
 * Получение позиции пользователя за столом
 */
function getUserPositionForDesk(desk: FurnitureItem): Vector3 {
  // Предполагаем, что пользователь сидит с одной стороны стола
  // Используем поворот мебели для определения стороны
  const sittingDistance = 0.3; // 30см от края стола
  
  // Базовая позиция (перед столом по оси Z)
  let userOffset = { x: 0, y: 0, z: desk.dimensions.depth / 2 + sittingDistance };
  
  // Применяем поворот стола
  const rotationY = desk.rotation.y * (Math.PI / 180);
  const rotatedOffset = {
    x: userOffset.x * Math.cos(rotationY) - userOffset.z * Math.sin(rotationY),
    y: userOffset.y,
    z: userOffset.x * Math.sin(rotationY) + userOffset.z * Math.cos(rotationY)
  };
  
  return {
    x: desk.position.x + rotatedOffset.x,
    y: desk.position.y + 0.75, // Высота сидящего человека (плечи)
    z: desk.position.z + rotatedOffset.z
  };
}

/**
 * Получение направления взгляда пользователя
 */
function getFacingDirectionForDesk(desk: FurnitureItem): Vector3 {
  // Направление к центру стола
  const rotationY = desk.rotation.y * (Math.PI / 180);
  
  return {
    x: -Math.sin(rotationY),
    y: 0,
    z: -Math.cos(rotationY)
  };
}

/**
 * Расчет векторов теней между источниками света и рабочими поверхностями
 */
export function calculateShadowVectors(
  lights: LightSource[],
  furniture: FurnitureItem[]
): ShadowAnalysis[] {
  const shadowAnalyses: ShadowAnalysis[] = [];
  const workAreaAnalysis = analyzeWorkAreas(furniture);
  
  for (const light of lights) {
    if (!light.isActive) continue;
    
    for (const workArea of workAreaAnalysis) {
      const analysis = analyzeShadowForWorkArea(light, workArea, furniture);
      if (analysis) {
        shadowAnalyses.push(analysis);
      }
    }
  }
  
  return shadowAnalyses;
}

/**
 * Анализ теней для конкретной рабочей зоны
 */
function analyzeShadowForWorkArea(
  light: LightSource,
  workArea: {
    furnitureId: string;
    workAreas: Vector3[];
    userPosition: Vector3;
    facingDirection: Vector3;
  },
  allFurniture: FurnitureItem[]
): ShadowAnalysis | null {
  const { furnitureId, workAreas, userPosition, facingDirection } = workArea;
  
  // Вектор от источника света к пользователю
  const lightToUser = Vector3Utils.subtract(userPosition, light.position);
  const lightToUserNormalized = Vector3Utils.normalize(lightToUser);
  
  // Проверяем, находится ли свет позади пользователя
  const dotProduct = Vector3Utils.dot(lightToUserNormalized, facingDirection);
  const isLightBehindUser = dotProduct < -0.5; // Угол больше 120 градусов
  
  if (!isLightBehindUser) {
    return null; // Нет проблемы с тенью
  }
  
  // Рассчитываем влияние тени на рабочие области
  const affectedWorkAreas: ShadowAnalysis['affectedWorkAreas'] = [];
  
  for (const workPoint of workAreas) {
    // Проверяем, блокируется ли свет пользователем
    const shadowFactor = calculateShadowFactor(light.position, workPoint, userPosition);
    
    if (shadowFactor < 0.8) { // Значительное затенение
      const illuminanceLoss = (1 - shadowFactor) * 100;
      affectedWorkAreas.push({
        point: workPoint,
        illuminanceLoss
      });
    }
  }
  
  if (affectedWorkAreas.length === 0) {
    return null;
  }
  
  // Рассчитываем параметры тени
  const shadowVector = lightToUser;
  const shadowLength = Vector3Utils.length(shadowVector);
  const shadowArea = estimateShadowArea(userPosition, workAreas);
  
  // Определяем уровень риска
  const averageIlluminanceLoss = affectedWorkAreas.reduce(
    (sum, area) => sum + area.illuminanceLoss, 0
  ) / affectedWorkAreas.length;
  
  let riskLevel: 'low' | 'medium' | 'high';
  if (averageIlluminanceLoss > 70) riskLevel = 'high';
  else if (averageIlluminanceLoss > 40) riskLevel = 'medium';
  else riskLevel = 'low';
  
  return {
    lightId: light.id,
    furnitureId,
    shadowVector,
    shadowLength,
    shadowArea,
    affectedWorkAreas,
    riskLevel
  };
}

/**
 * Расчет коэффициента затенения (0 = полная тень, 1 = нет тени)
 */
function calculateShadowFactor(
  lightPosition: Vector3,
  targetPoint: Vector3,
  obstaclePosition: Vector3,
  obstacleRadius: number = 0.3 // Радиус "тени" от человека
): number {
  // Вектор от света к целевой точке
  const lightToTarget = Vector3Utils.subtract(targetPoint, lightPosition);
  const lightToTargetLength = Vector3Utils.length(lightToTarget);
  
  if (lightToTargetLength === 0) return 1;
  
  const lightToTargetNormalized = Vector3Utils.normalize(lightToTarget);
  
  // Вектор от света к препятствию
  const lightToObstacle = Vector3Utils.subtract(obstaclePosition, lightPosition);
  
  // Проекция препятствия на луч света
  const projectionLength = Vector3Utils.dot(lightToObstacle, lightToTargetNormalized);
  
  // Если препятствие позади света или за целевой точкой, нет затенения
  if (projectionLength <= 0 || projectionLength >= lightToTargetLength) {
    return 1;
  }
  
  // Точка проекции на луче
  const projectionPoint = Vector3Utils.add(
    lightPosition,
    Vector3Utils.multiply(lightToTargetNormalized, projectionLength)
  );
  
  // Расстояние от препятствия до луча
  const distanceToRay = Vector3Utils.distance(obstaclePosition, projectionPoint);
  
  // Если препятствие далеко от луча, нет затенения
  if (distanceToRay > obstacleRadius) {
    return 1;
  }
  
  // Рассчитываем коэффициент затенения на основе расстояния
  const shadowFactor = Math.max(0, distanceToRay / obstacleRadius);
  
  return shadowFactor;
}

/**
 * Оценка площади тени
 */
function estimateShadowArea(userPosition: Vector3, workAreas: Vector3[]): number {
  if (workAreas.length === 0) return 0;
  
  // Простая оценка: считаем количество затененных точек
  const gridCellArea = 0.04; // 20см × 20см = 0.04 м²
  return workAreas.length * gridCellArea;
}

/**
 * Генерация предупреждений о тенях
 */
export function generateShadowWarnings(
  shadowAnalyses: ShadowAnalysis[],
  lights: LightSource[],
  room: RoomConfig
): ShadowWarning[] {
  const warnings: ShadowWarning[] = [];
  
  for (const analysis of shadowAnalyses) {
    const light = lights.find(l => l.id === analysis.lightId);
    if (!light) continue;
    
    // Генерируем предложения по альтернативным позициям
    const suggestedPositions = generateAlternativeLightPositions(
      light,
      analysis,
      room
    );
    
    // Формируем сообщение на русском языке
    let message: string;
    let severity: ShadowWarning['severity'];
    
    switch (analysis.riskLevel) {
      case 'high':
        message = `⚠️ Критическая проблема с тенью: Источник света "${light.id}" создает сильное затенение рабочей зоны. Рекомендуется переместить источник света.`;
        severity = 'high';
        break;
      case 'medium':
        message = `⚠️ Проблема с тенью: Источник света "${light.id}" частично затеняет рабочую зону. Рассмотрите возможность изменения позиции.`;
        severity = 'medium';
        break;
      default:
        message = `💡 Небольшое затенение от источника света "${light.id}". Можно улучшить освещение рабочей зоны.`;
        severity = 'low';
    }
    
    warnings.push({
      id: `shadow_${analysis.lightId}_${analysis.furnitureId}`,
      furnitureId: analysis.furnitureId,
      lightId: analysis.lightId,
      message,
      severity,
      suggestedPositions,
      type: 'behind_user'
    });
  }
  
  return warnings;
}

/**
 * Генерация альтернативных позиций для источников света
 */
function generateAlternativeLightPositions(
  light: LightSource,
  analysis: ShadowAnalysis,
  room: RoomConfig
): Vector3[] {
  const suggestions: Vector3[] = [];
  
  // Предлагаем позиции спереди и по бокам от рабочей зоны
  const currentPos = light.position;
  
  // Позиция спереди (противоположная сторона от текущей)
  const frontPosition = {
    x: room.dimensions.length - currentPos.x,
    y: currentPos.y,
    z: currentPos.z
  };
  
  if (GeometryUtils.isPointInRoom(frontPosition, room)) {
    suggestions.push(frontPosition);
  }
  
  // Позиции по бокам
  const sidePositions = [
    { x: currentPos.x, y: currentPos.y, z: room.dimensions.width * 0.25 },
    { x: currentPos.x, y: currentPos.y, z: room.dimensions.width * 0.75 },
    { x: room.dimensions.length * 0.25, y: currentPos.y, z: currentPos.z },
    { x: room.dimensions.length * 0.75, y: currentPos.y, z: currentPos.z }
  ];
  
  for (const pos of sidePositions) {
    if (GeometryUtils.isPointInRoom(pos, room)) {
      suggestions.push(pos);
    }
  }
  
  // Ограничиваем количество предложений
  return suggestions.slice(0, 3);
}

/**
 * Обновление анализа теней в реальном времени
 */
export function updateShadowAnalysis(
  lights: LightSource[],
  furniture: FurnitureItem[],
  room: RoomConfig
): {
  shadowAnalyses: ShadowAnalysis[];
  warnings: ShadowWarning[];
  affectedWorkAreas: number;
  totalRiskScore: number;
} {
  const shadowAnalyses = calculateShadowVectors(lights, furniture);
  const warnings = generateShadowWarnings(shadowAnalyses, lights, room);
  
  // Подсчет статистики
  const affectedWorkAreas = shadowAnalyses.reduce(
    (total, analysis) => total + analysis.affectedWorkAreas.length,
    0
  );
  
  const totalRiskScore = shadowAnalyses.reduce((total, analysis) => {
    const riskMultiplier = analysis.riskLevel === 'high' ? 3 : 
                          analysis.riskLevel === 'medium' ? 2 : 1;
    return total + (analysis.affectedWorkAreas.length * riskMultiplier);
  }, 0);
  
  return {
    shadowAnalyses,
    warnings,
    affectedWorkAreas,
    totalRiskScore
  };
}

/**
 * Проверка качества освещения рабочих зон
 */
export function checkWorkAreaIllumination(
  lights: LightSource[],
  furniture: FurnitureItem[],
  targetLux: number = 500
): Array<{
  furnitureId: string;
  averageIlluminance: number;
  minIlluminance: number;
  maxIlluminance: number;
  uniformityRatio: number;
  meetsStandards: boolean;
  recommendations: string[];
}> {
  const workAreaAnalysis = analyzeWorkAreas(furniture);
  const results: Array<{
    furnitureId: string;
    averageIlluminance: number;
    minIlluminance: number;
    maxIlluminance: number;
    uniformityRatio: number;
    meetsStandards: boolean;
    recommendations: string[];
  }> = [];
  
  for (const workArea of workAreaAnalysis) {
    const illuminanceValues: number[] = [];
    
    // Рассчитываем освещенность для каждой точки рабочей зоны
    for (const point of workArea.workAreas) {
      const illuminance = calculateCumulativeIlluminance(lights, point);
      illuminanceValues.push(illuminance.illuminance);
    }
    
    if (illuminanceValues.length === 0) continue;
    
    // Статистика освещенности
    const averageIlluminance = illuminanceValues.reduce((a, b) => a + b, 0) / illuminanceValues.length;
    const minIlluminance = Math.min(...illuminanceValues);
    const maxIlluminance = Math.max(...illuminanceValues);
    const uniformityRatio = minIlluminance / averageIlluminance;
    
    // Проверка соответствия стандартам
    const meetsStandards = averageIlluminance >= targetLux && uniformityRatio >= 0.6;
    
    // Генерация рекомендаций
    const recommendations: string[] = [];
    
    if (averageIlluminance < targetLux) {
      recommendations.push(`Увеличить общую освещенность до ${targetLux} люкс`);
    }
    
    if (uniformityRatio < 0.6) {
      recommendations.push('Улучшить равномерность освещения (добавить дополнительные источники света)');
    }
    
    if (maxIlluminance > targetLux * 2) {
      recommendations.push('Снизить яркость в некоторых зонах для предотвращения бликов');
    }
    
    results.push({
      furnitureId: workArea.furnitureId,
      averageIlluminance,
      minIlluminance,
      maxIlluminance,
      uniformityRatio,
      meetsStandards,
      recommendations
    });
  }
  
  return results;
}