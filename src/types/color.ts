/**
 * Типы и интерфейсы для работы с цветами
 */

// RGB цветовая модель (0-255)
export interface RGBColor {
  r: number; // Красный компонент (0-255)
  g: number; // Зеленый компонент (0-255)
  b: number; // Синий компонент (0-255)
}

// HSL цветовая модель
export interface HSLColor {
  h: number; // Оттенок (0-360 градусов)
  s: number; // Насыщенность (0-100%)
  l: number; // Яркость (0-100%)
}

// Унифицированная модель цвета
export interface UnifiedColor {
  hex: string;     // HEX представление (#RRGGBB)
  rgb: RGBColor;   // RGB компоненты
  hsl: HSLColor;   // HSL компоненты
  lrv: number;     // Light Reflectance Value (0-100%)
}

// Форматы цвета для пользовательского ввода
export type ColorFormat = 'rgb' | 'hsl' | 'hex';

// Состояние цветового контроля
export interface ColorState {
  current: UnifiedColor;
  format: ColorFormat;
  isValid: boolean;
  preview?: UnifiedColor;
}

// Результат валидации цвета
export interface ColorValidation {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

// Материал из библиотеки
export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  color: string;
  lrv: number;
  description?: string;
  manufacturer?: string;
  tags?: string[];
}

// Категории материалов
export enum MaterialCategory {
  PAINT = 'paint',
  WALLPAPER = 'wallpaper', 
  STONE = 'stone',
  WOOD = 'wood',
  METAL = 'metal',
  FABRIC = 'fabric',
  CERAMIC = 'ceramic',
  CONCRETE = 'concrete'
}

// Избранный цвет (упрощенная версия для localStorage)
export interface FavoriteColor extends UnifiedColor {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt?: Date;
}

// Состояние палитры избранных цветов
export interface ColorPaletteState {
  favorites: FavoriteColor[];
  isLoading: boolean;
  error?: string;
}

// Настройки предпросмотра
export interface PreviewSettings {
  enabled: boolean;
  showInRealTime: boolean;
  hoverPreview: boolean;
  confirmBeforeApply: boolean;
}

// Ошибки валидации цвета
export class ColorValidationError extends Error {
  constructor(
    public field: string,
    public value: any,
    public expectedRange: string
  ) {
    super(`Некорректное значение ${field}: ${value}. Ожидается: ${expectedRange}`);
    this.name = 'ColorValidationError';
  }
}

// Ошибки конверсии цвета
export class ColorConversionError extends Error {
  constructor(
    public fromFormat: ColorFormat,
    public toFormat: ColorFormat,
    public originalError: string
  ) {
    super(`Ошибка конверсии из ${fromFormat} в ${toFormat}: ${originalError}`);
    this.name = 'ColorConversionError';
  }
}

// Утилитарный тип для результата операции
export type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

// Константы для валидации
export const COLOR_CONSTANTS = {
  RGB: {
    MIN: 0,
    MAX: 255
  },
  HSL: {
    HUE_MIN: 0,
    HUE_MAX: 360,
    SATURATION_MIN: 0,
    SATURATION_MAX: 100,
    LIGHTNESS_MIN: 0,
    LIGHTNESS_MAX: 100
  },
  LRV: {
    MIN: 0,
    MAX: 100
  },
  HEX_PATTERN: /^#[0-9A-Fa-f]{6}$/
} as const;

// Предустановленные цвета для быстрого доступа
export const PRESET_COLORS: Record<string, UnifiedColor> = {
  white: {
    hex: '#FFFFFF',
    rgb: { r: 255, g: 255, b: 255 },
    hsl: { h: 0, s: 0, l: 100 },
    lrv: 89
  },
  lightGray: {
    hex: '#F5F5F5',
    rgb: { r: 245, g: 245, b: 245 },
    hsl: { h: 0, s: 0, l: 96 },
    lrv: 83
  },
  mediumGray: {
    hex: '#808080',
    rgb: { r: 128, g: 128, b: 128 },
    hsl: { h: 0, s: 0, l: 50 },
    lrv: 21
  },
  darkGray: {
    hex: '#404040',
    rgb: { r: 64, g: 64, b: 64 },
    hsl: { h: 0, s: 0, l: 25 },
    lrv: 6
  },
  black: {
    hex: '#000000',
    rgb: { r: 0, g: 0, b: 0 },
    hsl: { h: 0, s: 0, l: 0 },
    lrv: 0
  },
  beige: {
    hex: '#F5F5DC',
    rgb: { r: 245, g: 245, b: 220 },
    hsl: { h: 60, s: 56, l: 91 },
    lrv: 79
  },
  cream: {
    hex: '#FFFDD0',
    rgb: { r: 255, g: 253, b: 208 },
    hsl: { h: 57, s: 100, l: 91 },
    lrv: 85
  },
  warmWhite: {
    hex: '#FAF0E6',
    rgb: { r: 250, g: 240, b: 230 },
    hsl: { h: 30, s: 67, l: 94 },
    lrv: 81
  }
} as const;