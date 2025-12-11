// Движок расчета освещения - основная математика

import { 
  Vector3, 
  LightSource, 
  RoomConfig, 
  LIGHTING_STANDARDS,
  ENERGY_CONSTANTS 
} from '../types';
import { 
  IlluminanceCalculation, 
  LRVCalculation, 
  InverseSquareLawResult,
  LightingRequirements 
} from '../types/calculations';

/**
 * Расчет LRV (Light Reflectance Value) из RGB цвета
 * Использует стандартную формулу CIE для расчета относительной яркости
 */
export function calculateLRV(hexColor: string): LRVCalculation {
  // Убираем # если есть
  const hex = hexColor.replace('#', '');
  
  // Конвертируем в RGB (0-255)
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Нормализуем в диапазон 0-1
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  
  // Применяем гамма-коррекцию (sRGB)
  const rLinear = rNorm <= 0.03928 ? rNorm / 12.92 : Math.pow((rNorm + 0.055) / 1.055, 2.4);
  const gLinear = gNorm <= 0.03928 ? gNorm / 12.92 : Math.pow((gNorm + 0.055) / 1.055, 2.4);
  const bLinear = bNorm <= 0.03928 ? bNorm / 12.92 : Math.pow((bNorm + 0.055) / 1.055, 2.4);
  
  // Рассчитываем относительную яркость по формуле CIE
  const luminance = 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
  
  // Конвертируем в LRV (0-100%)
  const lrv = Math.round(luminance * 100);
  
  // Определяем категорию
  let category: 'dark' | 'medium' | 'light';
  if (lrv < 30) category = 'dark';
  else if (lrv < 70) category = 'medium';
  else category = 'light';
  
  return {
    color: hexColor,
    rgb: { r, g, b },
    lrv,
    category
  };
}

/**
 * Расчет расстояния между двумя точками в 3D пространстве
 */
export function calculateDistance(point1: Vector3, point2: Vector3): number {
  const dx = point2.x - point1.x;
  const dy = point2.y - point1.y;
  const dz = point2.z - point1.z;
  
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Расчет освещенности по закону обратных квадратов
 * I = P / (4π * r²) * cos(θ)
 * где P - световой поток (люмены), r - расстояние, θ - угол падения
 */
export function calculateInverseSquareLaw(
  lightSource: LightSource,
  targetPoint: Vector3
): InverseSquareLawResult {
  const distance = calculateDistance(lightSource.position, targetPoint);
  
  // Избегаем деления на ноль
  if (distance < 0.01) {
    return {
      lightSource,
      targetPoint,
      distance: 0.01,
      intensity: lightSource.intensity,
      angle: 0,
      efficiency: 1
    };
  }
  
  // Вектор от источника света к целевой точке
  const lightVector = {
    x: targetPoint.x - lightSource.position.x,
    y: targetPoint.y - lightSource.position.y,
    z: targetPoint.z - lightSource.position.z
  };
  
  // Нормализуем вектор
  const vectorLength = Math.sqrt(
    lightVector.x * lightVector.x + 
    lightVector.y * lightVector.y + 
    lightVector.z * lightVector.z
  );
  
  const normalizedVector = {
    x: lightVector.x / vectorLength,
    y: lightVector.y / vectorLength,
    z: lightVector.z / vectorLength
  };
  
  // Предполагаем, что поверхность горизонтальная (нормаль направлена вверх)
  const surfaceNormal = { x: 0, y: 1, z: 0 };
  
  // Вычисляем угол падения света (скалярное произведение)
  const cosAngle = Math.abs(
    normalizedVector.x * surfaceNormal.x +
    normalizedVector.y * surfaceNormal.y +
    normalizedVector.z * surfaceNormal.z
  );
  
  const angle = Math.acos(cosAngle) * (180 / Math.PI);
  
  // Базовая формула закона обратных квадратов
  const baseIntensity = lightSource.intensity / (4 * Math.PI * distance * distance);
  
  // Применяем косинус угла падения (закон Ламберта)
  const intensity = baseIntensity * cosAngle;
  
  // Коэффициент эффективности (учитывает тип источника света)
  let efficiency = 1;
  
  // Для направленных источников света учитываем угол освещения
  if (lightSource.angle && lightSource.angle < 180) {
    const halfAngle = lightSource.angle / 2;
    const lightAngle = Math.acos(Math.abs(normalizedVector.y)) * (180 / Math.PI);
    
    if (lightAngle > halfAngle) {
      // Вне конуса освещения
      efficiency = 0;
    } else {
      // Плавное затухание к краям конуса
      efficiency = Math.cos((lightAngle / halfAngle) * (Math.PI / 2));
    }
  }
  
  return {
    lightSource,
    targetPoint,
    distance,
    intensity: intensity * efficiency,
    angle,
    efficiency
  };
}

/**
 * Расчет кумулятивной освещенности от множественных источников света
 */
export function calculateCumulativeIlluminance(
  lightSources: LightSource[],
  targetPoint: Vector3
): IlluminanceCalculation {
  const contributions: IlluminanceCalculation['contributions'] = [];
  let totalIlluminance = 0;
  
  // Рассчитываем вклад каждого активного источника света
  for (const light of lightSources) {
    if (!light.isActive) continue;
    
    const result = calculateInverseSquareLaw(light, targetPoint);
    
    contributions.push({
      lightId: light.id,
      distance: result.distance,
      angle: result.angle,
      contribution: result.intensity
    });
    
    totalIlluminance += result.intensity;
  }
  
  return {
    point: targetPoint,
    illuminance: totalIlluminance,
    contributions,
    shadowFactor: 1 // Будет рассчитан в анализе теней
  };
}

/**
 * Расчет требований к освещению для помещения
 * Формула: (Площадь × ЦелевойЛюкс) ÷ (ОтражениеСтен × КоэффициентИспользования)
 */
export function calculateLightingRequirements(room: RoomConfig): LightingRequirements {
  const area = room.dimensions.length * room.dimensions.width;
  const standards = LIGHTING_STANDARDS[room.roomType];
  
  if (!standards) {
    throw new Error(`Неизвестный тип помещения: ${room.roomType}`);
  }
  
  const targetLux = standards.optimalLux;
  const wallReflectance = room.wallLRV / 100; // Конвертируем в 0-1
  
  // Коэффициент использования (зависит от геометрии помещения и отражения)
  const roomIndex = (room.dimensions.length * room.dimensions.width) / 
                   (room.dimensions.height * (room.dimensions.length + room.dimensions.width));
  
  // Упрощенный расчет коэффициента использования
  const utilizationFactor = 0.3 + (wallReflectance * 0.4) + (roomIndex * 0.1);
  
  // Коэффициент обслуживания (учитывает загрязнение и старение ламп)
  const maintenanceFactor = 0.8;
  
  // Основная формула расчета требуемых люменов
  const requiredLumens = Math.round(
    (area * targetLux) / (utilizationFactor * maintenanceFactor)
  );
  
  // Рекомендуемое количество источников света (исходя из типичной мощности)
  const typicalLumensPerLight = 1000; // Типичная LED лампа
  const recommendedLights = Math.ceil(requiredLumens / typicalLumensPerLight);
  
  return {
    roomArea: area,
    targetLux,
    wallReflectance,
    utilizationFactor,
    maintenanceFactor,
    requiredLumens,
    recommendedLights
  };
}

/**
 * Расчет энергопотребления источника света
 */
export function calculateEnergyConsumption(
  lightSource: LightSource,
  dailyUsageHours: number = ENERGY_CONSTANTS.DAILY_USAGE_HOURS,
  electricityRate: number = ENERGY_CONSTANTS.ELECTRICITY_RATE
): {
  dailyConsumption: number; // кВт·ч
  dailyCost: number; // $
  annualConsumption: number; // кВт·ч
  annualCost: number; // $
  co2Emissions: number; // кг CO2 в год
} {
  // Конвертируем мощность из Ватт в кВт
  const powerKW = lightSource.power / 1000;
  
  // Дневное потребление
  const dailyConsumption = powerKW * dailyUsageHours;
  const dailyCost = dailyConsumption * electricityRate;
  
  // Годовое потребление
  const annualConsumption = dailyConsumption * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  const annualCost = dailyCost * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  
  // CO2 выбросы
  const co2Emissions = annualConsumption * ENERGY_CONSTANTS.CO2_PER_KWH;
  
  return {
    dailyConsumption,
    dailyCost,
    annualConsumption,
    annualCost,
    co2Emissions
  };
}

/**
 * Сравнение экономии при замене лампы на LED
 */
export function calculateLEDSavings(
  oldPower: number, // Ватт
  newLEDPower: number, // Ватт
  dailyUsageHours: number = ENERGY_CONSTANTS.DAILY_USAGE_HOURS,
  electricityRate: number = ENERGY_CONSTANTS.ELECTRICITY_RATE
): {
  powerSavings: number; // Ватт
  dailySavings: number; // $
  annualSavings: number; // $
  co2Reduction: number; // кг CO2 в год
  paybackPeriod: number; // месяцы (при стоимости LED $20)
} {
  const powerSavings = oldPower - newLEDPower;
  
  // Экономия в день
  const dailyEnergySavings = (powerSavings / 1000) * dailyUsageHours; // кВт·ч
  const dailySavings = dailyEnergySavings * electricityRate;
  
  // Экономия в год
  const annualSavings = dailySavings * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  
  // Сокращение CO2
  const co2Reduction = dailyEnergySavings * ENERGY_CONSTANTS.DAYS_PER_YEAR * ENERGY_CONSTANTS.CO2_PER_KWH;
  
  // Срок окупаемости (предполагаем стоимость LED лампы $20)
  const ledCost = 20;
  const paybackPeriod = annualSavings > 0 ? (ledCost / annualSavings) * 12 : Infinity;
  
  return {
    powerSavings,
    dailySavings,
    annualSavings,
    co2Reduction,
    paybackPeriod: Math.round(paybackPeriod)
  };
}

/**
 * Утилитарная функция для проверки валидности позиции в помещении
 */
export function isPositionInRoom(position: Vector3, room: RoomConfig): boolean {
  return (
    position.x >= 0 && position.x <= room.dimensions.length &&
    position.y >= 0 && position.y <= room.dimensions.height &&
    position.z >= 0 && position.z <= room.dimensions.width
  );
}

/**
 * Генерация сетки точек для расчета тепловой карты
 */
export function generateHeatmapGrid(
  room: RoomConfig,
  resolution: number = 0.5 // точек на метр
): Vector3[] {
  const points: Vector3[] = [];
  const stepX = 1 / resolution;
  const stepZ = 1 / resolution;
  
  // Генерируем точки на уровне пола (y = 0.8м - рабочая поверхность)
  const workSurfaceHeight = 0.8;
  
  for (let x = stepX / 2; x < room.dimensions.length; x += stepX) {
    for (let z = stepZ / 2; z < room.dimensions.width; z += stepZ) {
      points.push({
        x,
        y: workSurfaceHeight,
        z
      });
    }
  }
  
  return points;
}