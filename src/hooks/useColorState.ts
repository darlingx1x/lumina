/**
 * Хуки для управления состоянием цвета
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  UnifiedColor, 
  ColorState, 
  ColorFormat, 
  RGBColor,
  FavoriteColor, 
  HSLColor,
  ColorValidation,
  PRESET_COLORS 
} from '../types/color';
import { 
  convertColor, 
  createUnifiedColorFromRgb, 
  createUnifiedColorFromHsl, 
  createUnifiedColorFromHex 
} from '../utils/colorConversion';
import { validateRGB, validateHSL, validateHex } from '../utils/colorValidation';

/**
 * Хук для управления состоянием цвета
 */
export const useColorState = (initialColor?: UnifiedColor) => {
  const [colorState, setColorState] = useState<ColorState>(() => ({
    current: initialColor || PRESET_COLORS.white,
    format: 'hex' as ColorFormat,
    isValid: true,
    preview: undefined
  }));

  // Обновление текущего цвета
  const updateColor = useCallback((color: UnifiedColor) => {
    setColorState(prev => ({
      ...prev,
      current: color,
      isValid: true
    }));
  }, []);

  // Обновление цвета из RGB
  const updateFromRGB = useCallback((rgb: RGBColor) => {
    const validation = validateRGB(rgb);
    if (validation.isValid) {
      const color = createUnifiedColorFromRgb(rgb);
      updateColor(color);
    }
    setColorState(prev => ({
      ...prev,
      isValid: validation.isValid
    }));
  }, [updateColor]);

  // Обновление цвета из HSL
  const updateFromHSL = useCallback((hsl: HSLColor) => {
    const validation = validateHSL(hsl);
    if (validation.isValid) {
      const color = createUnifiedColorFromHsl(hsl);
      updateColor(color);
    }
    setColorState(prev => ({
      ...prev,
      isValid: validation.isValid
    }));
  }, [updateColor]);

  // Обновление цвета из HEX
  const updateFromHex = useCallback((hex: string) => {
    const validation = validateHex(hex);
    if (validation.isValid) {
      const result = createUnifiedColorFromHex(hex);
      if (result.success) {
        updateColor(result.data);
      }
    }
    setColorState(prev => ({
      ...prev,
      isValid: validation.isValid
    }));
  }, [updateColor]);

  // Изменение формата отображения
  const setFormat = useCallback((format: ColorFormat) => {
    setColorState(prev => ({
      ...prev,
      format
    }));
  }, []);

  // Установка предварительного просмотра
  const setPreview = useCallback((color?: UnifiedColor) => {
    setColorState(prev => ({
      ...prev,
      preview: color
    }));
  }, []);

  // Применение предварительного просмотра
  const applyPreview = useCallback(() => {
    setColorState(prev => {
      if (prev.preview) {
        return {
          ...prev,
          current: prev.preview,
          preview: undefined
        };
      }
      return prev;
    });
  }, []);

  // Отмена предварительного просмотра
  const cancelPreview = useCallback(() => {
    setColorState(prev => ({
      ...prev,
      preview: undefined
    }));
  }, []);

  return {
    colorState,
    updateColor,
    updateFromRGB,
    updateFromHSL,
    updateFromHex,
    setFormat,
    setPreview,
    applyPreview,
    cancelPreview
  };
};

/**
 * Хук для управления избранными цветами
 */
export const useFavoriteColors = () => {
  const [favorites, setFavorites] = useState<FavoriteColor[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Загрузка избранных цветов из localStorage
  useEffect(() => {
    setIsLoading(true);
    try {
      const saved = localStorage.getItem('lumina-favorite-colors');
      if (saved) {
        const parsed = JSON.parse(saved);
        setFavorites(parsed);
      }
    } catch (error) {
      console.error('Ошибка загрузки избранных цветов:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Сохранение избранных цветов в localStorage
  const saveFavorites = useCallback((colors: FavoriteColor[]) => {
    try {
      localStorage.setItem('lumina-favorite-colors', JSON.stringify(colors));
      setFavorites(colors);
    } catch (error) {
      console.error('Ошибка сохранения избранных цветов:', error);
    }
  }, []);

  // Добавление цвета в избранное
  const addFavorite = useCallback((color: FavoriteColor) => {
    const newFavorites = [...favorites, color];
    saveFavorites(newFavorites);
  }, [favorites, saveFavorites]);

  // Удаление цвета из избранного
  const removeFavorite = useCallback((index: number) => {
    const newFavorites = favorites.filter((_, i) => i !== index);
    saveFavorites(newFavorites);
  }, [favorites, saveFavorites]);

  // Проверка, есть ли цвет в избранном
  const isFavorite = useCallback((color: UnifiedColor) => {
    return favorites.some(fav => fav.hex === color.hex);
  }, [favorites]);

  // Очистка всех избранных цветов
  const clearFavorites = useCallback(() => {
    saveFavorites([]);
  }, [saveFavorites]);

  return {
    favorites,
    isLoading,
    addFavorite,
    removeFavorite,
    isFavorite,
    clearFavorites
  };
};

/**
 * Хук для валидации цвета в реальном времени
 */
export const useColorValidation = (color: UnifiedColor, format: ColorFormat) => {
  const validation = useMemo((): ColorValidation => {
    switch (format) {
      case 'rgb':
        return validateRGB(color.rgb);
      case 'hsl':
        return validateHSL(color.hsl);
      case 'hex':
        return validateHex(color.hex);
      default:
        return { isValid: true, errors: [] };
    }
  }, [color, format]);

  return validation;
};

/**
 * Хук для debounced обновления цвета
 */
export const useDebouncedColorUpdate = (
  callback: (color: UnifiedColor) => void,
  delay: number = 300
) => {
  const [timeoutId, setTimeoutId] = useState<number | null>(null);

  const debouncedUpdate = useCallback((color: UnifiedColor) => {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }

    const newTimeoutId = window.setTimeout(() => {
      callback(color);
    }, delay);

    setTimeoutId(newTimeoutId);
  }, [callback, delay, timeoutId]);

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return debouncedUpdate;
};

/**
 * Хук для предварительного просмотра цвета
 */
export const useColorPreview = (onPreview?: (color: UnifiedColor) => void) => {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previewColor, setPreviewColor] = useState<UnifiedColor | null>(null);

  // Начало предварительного просмотра
  const startPreview = useCallback((color: UnifiedColor) => {
    setPreviewColor(color);
    setIsPreviewMode(true);
    onPreview?.(color);
  }, [onPreview]);

  // Окончание предварительного просмотра
  const endPreview = useCallback(() => {
    setPreviewColor(null);
    setIsPreviewMode(false);
  }, []);

  // Применение предварительного просмотра
  const applyPreview = useCallback(() => {
    if (previewColor) {
      endPreview();
      return previewColor;
    }
    return null;
  }, [previewColor, endPreview]);

  return {
    isPreviewMode,
    previewColor,
    startPreview,
    endPreview,
    applyPreview
  };
};