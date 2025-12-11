// Типы для математических расчетов освещения

import { Vector3, LightSource, FurnitureItem } from './index';

// Результат расчета освещенности в точке
export interface IlluminanceCalculation {
  point: Vector3;
  illuminance: number; // люкс
  contributions: Array<{
    lightId: string;
    distance: number;
    angle: number;
    contribution: number; // люкс от этого источника
  }>;
  shadowFactor: number; // 0-1, где 1 = нет тени
}

// Параметры для расчета LRV (Light Reflectance Value)
export interface LRVCalculation {
  color: string; // hex цвет
  rgb: {
    r: number;
    g: number;
    b: number;
  };
  lrv: number; // 0-100%
  category: 'dark' | 'medium' | 'light';
}

// Расчет распределения света по закону обратных квадратов
export interface InverseSquareLawResult {
  lightSource: LightSource;
  targetPoint: Vector3;
  distance: number;
  intensity: number; // люкс в точке
  angle: number; // угол падения света
  efficiency: number; // коэффициент эффективности (0-1)
}

// Анализ теней
export interface ShadowAnalysis {
  lightId: string;
  furnitureId: string;
  shadowVector: Vector3;
  shadowLength: number;
  shadowArea: number;
  affectedWorkAreas: Array<{
    point: Vector3;
    illuminanceLoss: number; // процент потери освещенности
  }>;
  riskLevel: 'low' | 'medium' | 'high';
}

// Расчет требований к освещению
export interface LightingRequirements {
  roomArea: number; // м²
  targetLux: number;
  wallReflectance: number; // 0-1
  utilizationFactor: number; // коэффициент использования
  maintenanceFactor: number; // коэффициент обслуживания
  requiredLumens: number;
  recommendedLights: number; // количество источников
}

// Энергетические расчеты
export interface EnergyCalculation {
  lightSource: LightSource;
  dailyUsageHours: number;
  electricityRate: number; // $/кВт·ч
  calculations: {
    dailyConsumption: number; // кВт·ч
    dailyCost: number; // $
    monthlyConsumption: number; // кВт·ч
    monthlyCost: number; // $
    annualConsumption: number; // кВт·ч
    annualCost: number; // $
    co2Emissions: number; // кг CO2 в год
  };
}

// Сравнение энергоэффективности
export interface EfficiencyComparison {
  original: EnergyCalculation;
  replacement: EnergyCalculation;
  savings: {
    powerSavings: number; // Ватт
    dailySavings: number; // $
    monthlySavings: number; // $
    annualSavings: number; // $
    co2Reduction: number; // кг CO2 в год
    paybackPeriod: number; // месяцы
  };
  recommendation: {
    worthUpgrade: boolean;
    priority: 'low' | 'medium' | 'high';
    reason: string;
  };
}

// Расчет тепловой карты
export interface HeatmapCalculation {
  gridResolution: number; // точек на метр
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  points: Array<{
    x: number;
    z: number;
    illuminance: number;
    color: string;
    category: 'low' | 'optimal' | 'high';
  }>;
  statistics: {
    minIlluminance: number;
    maxIlluminance: number;
    averageIlluminance: number;
    uniformityRatio: number;
    optimalCoverage: number; // процент площади с оптимальным освещением
  };
}

// Алгоритм размещения источников света
export interface LightPlacementAlgorithm {
  roomDimensions: {
    length: number;
    width: number;
    height: number;
  };
  furniture: FurnitureItem[];
  requirements: LightingRequirements;
  constraints: {
    minDistanceFromWalls: number;
    minDistanceBetweenLights: number;
    maxDistanceFromWorkAreas: number;
    avoidFurnitureOverhead: boolean;
  };
  suggestions: Array<{
    position: Vector3;
    lightType: string;
    intensity: number;
    score: number; // 0-100, качество размещения
    reasoning: string[];
  }>;
}

// Интеллектуальная оценка освещения
export interface LightingEvaluation {
  overallScore: number; // 0-100
  coverage: {
    workAreas: number; // процент покрытия рабочих зон
    uniformity: number; // коэффициент равномерности
    efficiency: number; // энергоэффективность
  };
  issues: Array<{
    type: 'insufficient' | 'excessive' | 'shadow' | 'temperature' | 'placement';
    severity: 'low' | 'medium' | 'high';
    description: string;
    affectedAreas: Vector3[];
    suggestedFix: string;
  }>;
  strengths: string[];
  recommendations: Array<{
    action: 'add' | 'move' | 'adjust' | 'replace';
    target: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    estimatedImprovement: number; // баллы
  }>;
}

// Оптимизация освещения
export interface LightingOptimization {
  currentSetup: {
    lights: LightSource[];
    totalPower: number;
    averageIlluminance: number;
    uniformity: number;
    energyCost: number;
  };
  optimizedSetup: {
    lights: LightSource[];
    totalPower: number;
    averageIlluminance: number;
    uniformity: number;
    energyCost: number;
  };
  improvements: {
    powerReduction: number; // %
    illuminanceImprovement: number; // %
    uniformityImprovement: number; // %
    costSavings: number; // $ в год
  };
  steps: Array<{
    action: 'add' | 'remove' | 'move' | 'adjust';
    lightId: string;
    description: string;
    impact: string;
  }>;
}