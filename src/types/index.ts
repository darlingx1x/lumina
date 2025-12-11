// Базовые типы
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

// Типы помещений
export enum RoomType {
  LIVING = 'living',
  OFFICE = 'office', 
  BEDROOM = 'bedroom',
  KITCHEN = 'kitchen',
  BATHROOM = 'bathroom'
}

// Типы мебели
export enum FurnitureType {
  DESK = 'desk',
  SOFA = 'sofa',
  BOOKSHELF = 'bookshelf',
  TABLE = 'table',
  CHAIR = 'chair'
}

// Типы источников света
export enum LightType {
  CEILING = 'ceiling',
  FLOOR = 'floor',
  WALL = 'wall',
  WINDOW = 'window',
  PENDANT = 'pendant'
}

// Режимы освещения
export enum LightingMode {
  DAY = 'day',
  NIGHT = 'night',
  HEATMAP = 'heatmap'
}

// Конфигурация окна
export interface WindowConfig {
  id: string;
  position: Vector3;
  size: {
    width: number;
    height: number;
  };
  wall: 'north' | 'south' | 'east' | 'west';
  isActive: boolean;
}

// Конфигурация помещения
export interface RoomConfig {
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  roomType: RoomType;
  wallColor: string;
  wallLRV: number; // Light Reflectance Value (0-100%)
  windows: WindowConfig[];
}

// Элемент мебели
export interface FurnitureItem {
  id: string;
  type: FurnitureType;
  position: Vector3;
  rotation: Vector3;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  color?: string;
  material?: string;
}

// Источник света
export interface LightSource {
  id: string;
  type: LightType;
  position: Vector3;
  intensity: number; // люмены
  temperature: number; // Кельвины (2700K-6500K)
  color: string; // hex цвет
  isActive: boolean;
  power: number; // Ватты
  efficiency: number; // люмен/Ватт
  angle?: number; // угол освещения для направленных источников
}

// Предупреждение о тенях
export interface ShadowWarning {
  id: string;
  furnitureId: string;
  lightId: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  suggestedPositions: Vector3[];
  type: 'behind_user' | 'insufficient_light' | 'glare';
}

// Рекомендация по освещению
export interface LightingRecommendation {
  id: string;
  type: 'placement' | 'intensity' | 'temperature' | 'replacement';
  title: string;
  description: string;
  suggestedLights: Partial<LightSource>[];
  priority: 'low' | 'medium' | 'high';
  estimatedCost?: number;
  estimatedSavings?: number;
}

// Анализ освещения
export interface LightingAnalysis {
  totalLumens: number;
  averageIlluminance: number; // люкс
  minIlluminance: number;
  maxIlluminance: number;
  uniformityRatio: number; // отношение мин/макс
  energyConsumption: number; // Ватт
  shadowWarnings: ShadowWarning[];
  recommendations: LightingRecommendation[];
  calculatedAt: Date;
}

// Анализ энергоэффективности
export interface EnergyAnalysis {
  currentSetup: {
    totalPower: number; // Ватт
    dailyCost: number; // $ в день
    annualCost: number; // $ в год
    co2Emissions: number; // кг CO2 в год
  };
  recommendedSetup: {
    totalPower: number;
    dailyCost: number;
    annualCost: number;
    co2Emissions: number;
  };
  savings: {
    powerSavings: number; // Ватт
    dailySavings: number; // $ в день
    annualSavings: number; // $ в год
    co2Reduction: number; // кг CO2 в год
    paybackPeriod: number; // месяцы
  };
  ledAlternatives: Array<{
    originalLight: LightSource;
    ledReplacement: Partial<LightSource>;
    upfrontCost: number;
    monthlySavings: number;
  }>;
}

// Точка тепловой карты
export interface HeatmapPoint {
  x: number;
  z: number;
  illuminance: number; // люкс
  color: string; // hex цвет для визуализации
  temperature?: number; // цветовая температура в этой точке
}

// Стандарты освещенности для разных типов помещений
export interface LightingStandards {
  [key: string]: {
    minLux: number;
    optimalLux: number;
    maxLux: number;
    recommendedTemperature: number; // Кельвины
    cri: number; // Color Rendering Index
  };
}

// Константы стандартов освещения
export const LIGHTING_STANDARDS: LightingStandards = {
  [RoomType.LIVING]: {
    minLux: 150,
    optimalLux: 200,
    maxLux: 300,
    recommendedTemperature: 2700,
    cri: 80
  },
  [RoomType.OFFICE]: {
    minLux: 300,
    optimalLux: 500,
    maxLux: 750,
    recommendedTemperature: 4000,
    cri: 90
  },
  [RoomType.BEDROOM]: {
    minLux: 100,
    optimalLux: 150,
    maxLux: 200,
    recommendedTemperature: 2700,
    cri: 80
  },
  [RoomType.KITCHEN]: {
    minLux: 300,
    optimalLux: 500,
    maxLux: 750,
    recommendedTemperature: 4000,
    cri: 90
  },
  [RoomType.BATHROOM]: {
    minLux: 200,
    optimalLux: 300,
    maxLux: 500,
    recommendedTemperature: 4000,
    cri: 90
  }
};

// Константы для расчетов
export const ENERGY_CONSTANTS = {
  ELECTRICITY_RATE: 0.15, // $/кВт·ч
  DAILY_USAGE_HOURS: 4, // часов в день
  DAYS_PER_YEAR: 365,
  CO2_PER_KWH: 0.5, // кг CO2 на кВт·ч
};

// Эффективность различных типов ламп (люмен/Ватт)
export const LAMP_EFFICIENCY = {
  INCANDESCENT: 15,
  HALOGEN: 20,
  CFL: 60,
  LED: 100,
  LED_HIGH_EFFICIENCY: 150
};

// Типичная мощность ламп для замены
export const TYPICAL_LAMP_POWER = {
  INCANDESCENT_60W: 60,
  INCANDESCENT_100W: 100,
  LED_EQUIVALENT_60W: 8,
  LED_EQUIVALENT_100W: 12
};