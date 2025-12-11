/**
 * Утилиты для конверсии между цветовыми форматами
 */

import { 
  RGBColor, 
  HSLColor, 
  UnifiedColor, 
  ColorConversionError, 
  ColorFormat,
  COLOR_CONSTANTS,
  Result
} from '../types/color';

/**
 * Конвертирует RGB в HEX
 */
export const rgbToHex = (rgb: RGBColor): string => {
  const toHex = (n: number): string => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
};

/**
 * Конвертирует HEX в RGB
 */
export const hexToRgb = (hex: string): Result<RGBColor, ColorConversionError> => {
  const cleanHex = hex.replace('#', '');
  
  if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) {
    return {
      success: false,
      error: new ColorConversionError('hex', 'rgb', `Некорректный HEX формат: ${hex}`)
    };
  }
  
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  
  return {
    success: true,
    data: { r, g, b }
  };
};

/**
 * Конвертирует RGB в HSL
 */
export const rgbToHsl = (rgb: RGBColor): HSLColor => {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (diff !== 0) {
    s = l > 0.5 ? diff / (2 - max - min) : diff / (max + min);
    
    switch (max) {
      case r:
        h = ((g - b) / diff + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / diff + 2) / 6;
        break;
      case b:
        h = ((r - g) / diff + 4) / 6;
        break;
    }
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
};

/**
 * Конвертирует HSL в RGB
 */
export const hslToRgb = (hsl: HSLColor): RGBColor => {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;
  
  const hue2rgb = (p: number, q: number, t: number): number => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  
  let r, g, b;
  
  if (s === 0) {
    r = g = b = l; // Ахроматический цвет
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
};

/**
 * Рассчитывает LRV (Light Reflectance Value) из RGB
 * Использует формулу CIE Y для расчета яркости
 */
export const calculateLRV = (rgb: RGBColor): number => {
  // Нормализуем RGB значения
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  
  // Применяем гамма-коррекцию
  const gammaCorrect = (c: number): number => {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  
  const rLinear = gammaCorrect(r);
  const gLinear = gammaCorrect(g);
  const bLinear = gammaCorrect(b);
  
  // Рассчитываем относительную яркость по формуле CIE
  const luminance = 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
  
  // Конвертируем в LRV (0-100%)
  return Math.round(luminance * 100);
};

/**
 * Создает унифицированный объект цвета из RGB
 */
export const createUnifiedColorFromRgb = (rgb: RGBColor): UnifiedColor => {
  const hex = rgbToHex(rgb);
  const hsl = rgbToHsl(rgb);
  const lrv = calculateLRV(rgb);
  
  return { hex, rgb, hsl, lrv };
};

/**
 * Создает унифицированный объект цвета из HSL
 */
export const createUnifiedColorFromHsl = (hsl: HSLColor): UnifiedColor => {
  const rgb = hslToRgb(hsl);
  const hex = rgbToHex(rgb);
  const lrv = calculateLRV(rgb);
  
  return { hex, rgb, hsl, lrv };
};

/**
 * Создает унифицированный объект цвета из HEX
 */
export const createUnifiedColorFromHex = (hex: string): Result<UnifiedColor, ColorConversionError> => {
  const rgbResult = hexToRgb(hex);
  
  if (!rgbResult.success) {
    return {
      success: false,
      error: new ColorConversionError('hex', 'rgb', 'Некорректный HEX формат')
    };
  }
  
  const rgb = rgbResult.data;
  const hsl = rgbToHsl(rgb);
  const lrv = calculateLRV(rgb);
  
  return {
    success: true,
    data: { hex: hex.toUpperCase(), rgb, hsl, lrv }
  };
};

/**
 * Универсальная функция конверсии цвета
 */
export const convertColor = (
  value: string | RGBColor | HSLColor,
  fromFormat: ColorFormat
): Result<UnifiedColor, ColorConversionError> => {
  try {
    switch (fromFormat) {
      case 'rgb':
        if (typeof value === 'object' && 'r' in value) {
          return { success: true, data: createUnifiedColorFromRgb(value) };
        }
        throw new Error('Некорректный RGB объект');
        
      case 'hsl':
        if (typeof value === 'object' && 'h' in value) {
          return { success: true, data: createUnifiedColorFromHsl(value) };
        }
        throw new Error('Некорректный HSL объект');
        
      case 'hex':
        if (typeof value === 'string') {
          return createUnifiedColorFromHex(value);
        }
        throw new Error('HEX должен быть строкой');
        
      default:
        throw new Error(`Неподдерживаемый формат: ${fromFormat}`);
    }
  } catch (error) {
    return {
      success: false,
      error: new ColorConversionError(fromFormat, 'hex', error instanceof Error ? error.message : 'Неизвестная ошибка')
    };
  }
};

/**
 * Проверяет равенство двух цветов (с учетом погрешности округления)
 */
export const colorsEqual = (color1: UnifiedColor, color2: UnifiedColor, tolerance = 1): boolean => {
  return (
    Math.abs(color1.rgb.r - color2.rgb.r) <= tolerance &&
    Math.abs(color1.rgb.g - color2.rgb.g) <= tolerance &&
    Math.abs(color1.rgb.b - color2.rgb.b) <= tolerance
  );
};

/**
 * Интерполирует между двумя цветами
 */
export const interpolateColors = (color1: UnifiedColor, color2: UnifiedColor, factor: number): UnifiedColor => {
  const clampedFactor = Math.max(0, Math.min(1, factor));
  
  const rgb: RGBColor = {
    r: Math.round(color1.rgb.r + (color2.rgb.r - color1.rgb.r) * clampedFactor),
    g: Math.round(color1.rgb.g + (color2.rgb.g - color1.rgb.g) * clampedFactor),
    b: Math.round(color1.rgb.b + (color2.rgb.b - color1.rgb.b) * clampedFactor)
  };
  
  return createUnifiedColorFromRgb(rgb);
};

/**
 * Получает контрастный цвет (черный или белый) для заданного цвета
 */
export const getContrastColor = (color: UnifiedColor): UnifiedColor => {
  // Используем LRV для определения контрастности
  return color.lrv > 50 ? 
    { hex: '#000000', rgb: { r: 0, g: 0, b: 0 }, hsl: { h: 0, s: 0, l: 0 }, lrv: 0 } :
    { hex: '#FFFFFF', rgb: { r: 255, g: 255, b: 255 }, hsl: { h: 0, s: 0, l: 100 }, lrv: 89 };
};

/**
 * Форматирует цвет для отображения в зависимости от выбранного формата
 */
export const formatColorForDisplay = (color: UnifiedColor, format: ColorFormat): string => {
  switch (format) {
    case 'rgb':
      return `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
    case 'hsl':
      return `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`;
    case 'hex':
      return color.hex;
    default:
      return color.hex;
  }
};