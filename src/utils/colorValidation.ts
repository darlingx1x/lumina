/**
 * Валидаторы для цветовых форматов
 */

import { 
  RGBColor, 
  HSLColor, 
  ColorValidation, 
  ColorValidationError,
  COLOR_CONSTANTS 
} from '../types/color';

/**
 * Валидирует RGB значения
 */
export const validateRGB = (rgb: RGBColor): ColorValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Проверяем красный компонент
  if (!Number.isInteger(rgb.r) || rgb.r < COLOR_CONSTANTS.RGB.MIN || rgb.r > COLOR_CONSTANTS.RGB.MAX) {
    errors.push(`Красный компонент должен быть целым числом от ${COLOR_CONSTANTS.RGB.MIN} до ${COLOR_CONSTANTS.RGB.MAX}`);
  }
  
  // Проверяем зеленый компонент
  if (!Number.isInteger(rgb.g) || rgb.g < COLOR_CONSTANTS.RGB.MIN || rgb.g > COLOR_CONSTANTS.RGB.MAX) {
    errors.push(`Зеленый компонент должен быть целым числом от ${COLOR_CONSTANTS.RGB.MIN} до ${COLOR_CONSTANTS.RGB.MAX}`);
  }
  
  // Проверяем синий компонент
  if (!Number.isInteger(rgb.b) || rgb.b < COLOR_CONSTANTS.RGB.MIN || rgb.b > COLOR_CONSTANTS.RGB.MAX) {
    errors.push(`Синий компонент должен быть целым числом от ${COLOR_CONSTANTS.RGB.MIN} до ${COLOR_CONSTANTS.RGB.MAX}`);
  }
  
  // Предупреждения для крайних значений
  if (rgb.r === rgb.g && rgb.g === rgb.b) {
    if (rgb.r === 0) {
      warnings.push('Черный цвет может сильно поглощать свет');
    } else if (rgb.r === 255) {
      warnings.push('Белый цвет может создавать блики');
    } else {
      warnings.push('Серый цвет может выглядеть монотонно');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Валидирует HSL значения
 */
export const validateHSL = (hsl: HSLColor): ColorValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Проверяем оттенок (Hue)
  if (!Number.isFinite(hsl.h) || hsl.h < COLOR_CONSTANTS.HSL.HUE_MIN || hsl.h > COLOR_CONSTANTS.HSL.HUE_MAX) {
    errors.push(`Оттенок должен быть числом от ${COLOR_CONSTANTS.HSL.HUE_MIN} до ${COLOR_CONSTANTS.HSL.HUE_MAX} градусов`);
  }
  
  // Проверяем насыщенность (Saturation)
  if (!Number.isFinite(hsl.s) || hsl.s < COLOR_CONSTANTS.HSL.SATURATION_MIN || hsl.s > COLOR_CONSTANTS.HSL.SATURATION_MAX) {
    errors.push(`Насыщенность должна быть числом от ${COLOR_CONSTANTS.HSL.SATURATION_MIN} до ${COLOR_CONSTANTS.HSL.SATURATION_MAX}%`);
  }
  
  // Проверяем яркость (Lightness)
  if (!Number.isFinite(hsl.l) || hsl.l < COLOR_CONSTANTS.HSL.LIGHTNESS_MIN || hsl.l > COLOR_CONSTANTS.HSL.LIGHTNESS_MAX) {
    errors.push(`Яркость должна быть числом от ${COLOR_CONSTANTS.HSL.LIGHTNESS_MIN} до ${COLOR_CONSTANTS.HSL.LIGHTNESS_MAX}%`);
  }
  
  // Предупреждения для крайних значений
  if (hsl.s === 0) {
    warnings.push('Нулевая насыщенность создает серый цвет');
  }
  
  if (hsl.l <= 10) {
    warnings.push('Очень темный цвет может поглощать много света');
  } else if (hsl.l >= 90) {
    warnings.push('Очень светлый цвет может создавать блики');
  }
  
  if (hsl.s >= 90 && hsl.l >= 50) {
    warnings.push('Очень насыщенные яркие цвета могут утомлять глаза');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Валидирует HEX значение
 */
export const validateHex = (hex: string): ColorValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Проверяем базовый формат
  if (typeof hex !== 'string') {
    errors.push('HEX значение должно быть строкой');
    return { isValid: false, errors };
  }
  
  // Убираем пробелы
  const cleanHex = hex.trim();
  
  // Проверяем пустую строку
  if (cleanHex.length === 0) {
    errors.push('HEX значение не может быть пустым');
    return { isValid: false, errors };
  }
  
  // Проверяем наличие символа #
  if (!cleanHex.startsWith('#')) {
    errors.push('HEX значение должно начинаться с символа #');
  }
  
  // Проверяем длину
  if (cleanHex.length !== 7) {
    errors.push('HEX значение должно содержать 7 символов (#RRGGBB)');
  }
  
  // Проверяем корректность символов
  if (!COLOR_CONSTANTS.HEX_PATTERN.test(cleanHex)) {
    errors.push('HEX значение должно содержать только цифры 0-9 и буквы A-F');
  }
  
  // Предупреждения для специальных случаев
  if (errors.length === 0) {
    const upperHex = cleanHex.toUpperCase();
    
    if (upperHex === '#000000') {
      warnings.push('Черный цвет может сильно поглощать свет');
    } else if (upperHex === '#FFFFFF') {
      warnings.push('Белый цвет может создавать блики');
    } else if (/^#(.)\1(.)\2(.)\3$/.test(upperHex)) {
      // Проверяем на повторяющиеся символы (например, #AABBCC)
      warnings.push('Цвет можно записать в сокращенном формате');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Валидирует строковое представление RGB
 */
export const validateRGBString = (rgbString: string): ColorValidation => {
  const errors: string[] = [];
  
  // Проверяем формат rgb(r, g, b)
  const rgbMatch = rgbString.match(/^rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  
  if (!rgbMatch) {
    errors.push('RGB строка должна иметь формат rgb(r, g, b)');
    return { isValid: false, errors };
  }
  
  const [, rStr, gStr, bStr] = rgbMatch;
  const r = parseInt(rStr, 10);
  const g = parseInt(gStr, 10);
  const b = parseInt(bStr, 10);
  
  return validateRGB({ r, g, b });
};

/**
 * Валидирует строковое представление HSL
 */
export const validateHSLString = (hslString: string): ColorValidation => {
  const errors: string[] = [];
  
  // Проверяем формат hsl(h, s%, l%)
  const hslMatch = hslString.match(/^hsl\s*\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i);
  
  if (!hslMatch) {
    errors.push('HSL строка должна иметь формат hsl(h, s%, l%)');
    return { isValid: false, errors };
  }
  
  const [, hStr, sStr, lStr] = hslMatch;
  const h = parseFloat(hStr);
  const s = parseFloat(sStr);
  const l = parseFloat(lStr);
  
  return validateHSL({ h, s, l });
};

/**
 * Универсальный валидатор цвета
 */
export const validateColorInput = (input: string): ColorValidation => {
  const trimmedInput = input.trim();
  
  // Пустая строка
  if (trimmedInput.length === 0) {
    return { isValid: false, errors: ['Значение цвета не может быть пустым'] };
  }
  
  // Пробуем определить формат и валидировать
  if (trimmedInput.startsWith('#')) {
    return validateHex(trimmedInput);
  } else if (trimmedInput.toLowerCase().startsWith('rgb(')) {
    return validateRGBString(trimmedInput);
  } else if (trimmedInput.toLowerCase().startsWith('hsl(')) {
    return validateHSLString(trimmedInput);
  } else {
    return {
      isValid: false,
      errors: ['Неизвестный формат цвета. Поддерживаются: #RRGGBB, rgb(r,g,b), hsl(h,s%,l%)']
    };
  }
};

/**
 * Валидирует LRV значение
 */
export const validateLRV = (lrv: number): ColorValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!Number.isFinite(lrv)) {
    errors.push('LRV должен быть числом');
  } else if (lrv < COLOR_CONSTANTS.LRV.MIN || lrv > COLOR_CONSTANTS.LRV.MAX) {
    errors.push(`LRV должен быть от ${COLOR_CONSTANTS.LRV.MIN} до ${COLOR_CONSTANTS.LRV.MAX}%`);
  } else {
    // Предупреждения для крайних значений LRV
    if (lrv <= 5) {
      warnings.push('Очень низкий LRV - потребуется много света');
    } else if (lrv >= 85) {
      warnings.push('Очень высокий LRV - может создавать блики');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Создает исключение валидации
 */
export const createValidationError = (field: string, value: any, expectedRange: string): ColorValidationError => {
  return new ColorValidationError(field, value, expectedRange);
};

/**
 * Проверяет, является ли цвет доступным (достаточный контраст)
 */
export const validateColorAccessibility = (foreground: string, background: string): ColorValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Здесь можно добавить проверку контрастности по WCAG
  // Пока что базовая проверка
  if (foreground.toLowerCase() === background.toLowerCase()) {
    errors.push('Цвет текста и фона не должны совпадать');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};