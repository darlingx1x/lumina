/**
 * Главный компонент выбора цвета
 */

import React, { useCallback, useEffect } from 'react';
import { UnifiedColor, ColorFormat } from '../../types/color';
import { useColorState } from '../../hooks/useColorState';
import { 
  createUnifiedColorFromRgb, 
  createUnifiedColorFromHsl, 
  createUnifiedColorFromHex 
} from '../../utils/colorConversion';

import { RGBInputs } from './RGBInputs';
import { HSLInputs } from './HSLInputs';
import { HexInput } from './HexInput';
import { FormatSelector } from './FormatSelector';

interface ColorPickerProps {
  color: UnifiedColor;
  onChange: (color: UnifiedColor) => void;
  onPreview?: (color: UnifiedColor) => void;
  onPreviewEnd?: () => void;
  disabled?: boolean;
  showFormatSelector?: boolean;
  defaultFormat?: ColorFormat;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  color,
  onChange,
  onPreview,
  onPreviewEnd,
  disabled = false,
  showFormatSelector = true,
  defaultFormat = 'hex'
}) => {
  const { colorState, updateFromRGB, updateFromHSL, updateFromHex, setFormat } = useColorState(color);

  // Синхронизация с внешним цветом
  useEffect(() => {
    if (color.hex !== colorState.current.hex) {
      // Обновляем внутреннее состояние только если цвет действительно изменился
      setFormat(defaultFormat);
    }
  }, [color, colorState.current.hex, defaultFormat, setFormat]);

  // Обработчики изменений для каждого формата
  const handleRGBChange = useCallback((rgb: typeof color.rgb) => {
    const newColor = createUnifiedColorFromRgb(rgb);
    onChange(newColor);
    onPreview?.(newColor);
  }, [onChange, onPreview]);

  const handleHSLChange = useCallback((hsl: typeof color.hsl) => {
    const newColor = createUnifiedColorFromHsl(hsl);
    onChange(newColor);
    onPreview?.(newColor);
  }, [onChange, onPreview]);

  const handleHexChange = useCallback((hex: string) => {
    const result = createUnifiedColorFromHex(hex);
    if (result.success) {
      onChange(result.data);
      onPreview?.(result.data);
    }
  }, [onChange, onPreview]);

  const handleFormatChange = useCallback((format: ColorFormat) => {
    setFormat(format);
    onPreviewEnd?.();
  }, [setFormat, onPreviewEnd]);

  // Рендер компонента в зависимости от выбранного формата
  const renderColorInput = () => {
    switch (colorState.format) {
      case 'rgb':
        return (
          <RGBInputs
            rgb={color.rgb}
            onChange={handleRGBChange}
            disabled={disabled}
          />
        );
      case 'hsl':
        return (
          <HSLInputs
            hsl={color.hsl}
            onChange={handleHSLChange}
            disabled={disabled}
          />
        );
      case 'hex':
        return (
          <HexInput
            hex={color.hex}
            onChange={handleHexChange}
            disabled={disabled}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Переключатель форматов */}
      {showFormatSelector && (
        <FormatSelector
          currentFormat={colorState.format}
          onChange={handleFormatChange}
          disabled={disabled}
        />
      )}

      {/* Основной предпросмотр цвета */}
      <div className="flex items-center justify-center p-6 bg-gray-800/50 rounded-xl border border-gray-700">
        <div className="text-center space-y-3">
          <div 
            className="w-24 h-24 mx-auto rounded-xl border-2 border-gray-600 shadow-lg"
            style={{ backgroundColor: color.hex }}
          />
          <div className="text-sm text-gray-300 font-mono">
            {color.hex}
          </div>
          <div className="text-xs text-gray-400">
            LRV: {color.lrv}%
          </div>
        </div>
      </div>

      {/* Компонент ввода для выбранного формата */}
      <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700">
        {renderColorInput()}
      </div>

      {/* Информационная панель */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <h4 className="text-sm font-semibold text-white mb-3">Информация о цвете</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">RGB:</span>
              <span className="text-white font-mono">
                {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">HSL:</span>
              <span className="text-white font-mono">
                {color.hsl.h}°, {color.hsl.s}%, {color.hsl.l}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">HEX:</span>
              <span className="text-white font-mono">{color.hex}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">LRV:</span>
              <span className="text-white">{color.lrv}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Яркость:</span>
              <span className="text-white">
                {color.lrv > 50 ? 'Светлый' : color.lrv > 20 ? 'Средний' : 'Темный'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Контраст:</span>
              <span className="text-white">
                {color.lrv > 70 ? 'Высокий' : color.lrv > 30 ? 'Средний' : 'Низкий'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Рекомендации по освещению */}
      <div className="bg-blue-900/20 border border-blue-700 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-blue-300 mb-2">💡 Рекомендации по освещению</h4>
        <div className="text-xs text-blue-200 space-y-1">
          {color.lrv < 20 && (
            <div>• Темные стены поглощают много света - потребуется больше источников освещения</div>
          )}
          {color.lrv > 80 && (
            <div>• Светлые стены хорошо отражают свет - избегайте бликов</div>
          )}
          {color.lrv >= 20 && color.lrv <= 80 && (
            <div>• Оптимальный баланс отражения света для комфортного освещения</div>
          )}
          <div>• Рекомендуемая мощность освещения будет пересчитана автоматически</div>
        </div>
      </div>
    </div>
  );
};