/**
 * Компонент для ввода HEX значений
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { validateHex } from '../../utils/colorValidation';
import { createUnifiedColorFromHex } from '../../utils/colorConversion';
import { UnifiedColor } from '../../types/color';

interface HexInputProps {
  hex: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
}

export const HexInput: React.FC<HexInputProps> = ({ hex, onChange, disabled = false }) => {
  const [inputValue, setInputValue] = useState(hex);
  const [isCopied, setIsCopied] = useState(false);
  const validation = validateHex(inputValue);

  // Синхронизация с внешним значением
  useEffect(() => {
    setInputValue(hex);
  }, [hex]);

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    
    // Валидируем и применяем изменения только для корректных значений
    const trimmedValue = value.trim();
    const hexValidation = validateHex(trimmedValue);
    
    if (hexValidation.isValid) {
      onChange(trimmedValue.toUpperCase());
    }
  }, [onChange]);

  const handleBlur = useCallback(() => {
    // При потере фокуса возвращаем корректное значение если ввод некорректен
    if (!validation.isValid) {
      setInputValue(hex);
    }
  }, [validation.isValid, hex]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
  }, [handleBlur]);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Ошибка копирования в буфер обмена:', error);
    }
  }, [hex]);

  // Получаем RGB для предпросмотра
  const colorResult = createUnifiedColorFromHex(validation.isValid ? inputValue : hex);
  const previewColor = colorResult.success ? colorResult.data : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">HEX</h3>
        {previewColor && (
          <div 
            className="w-8 h-8 rounded border border-gray-600 shadow-inner"
            style={{ backgroundColor: previewColor.hex }}
            title={previewColor.hex}
          />
        )}
      </div>

      <div className="space-y-3">
        {/* Основное поле ввода */}
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onBlur={handleBlur}
            onKeyPress={handleKeyPress}
            disabled={disabled}
            placeholder="#FFFFFF"
            className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white font-mono text-lg focus:outline-none focus:ring-2 transition-colors disabled:opacity-50 ${
              validation.isValid 
                ? 'border-gray-600 focus:ring-blue-500' 
                : 'border-red-500 focus:ring-red-500'
            }`}
          />
          
          {/* Кнопка копирования */}
          <button
            onClick={copyToClipboard}
            disabled={disabled || !validation.isValid}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            title="Копировать в буфер обмена"
          >
            {isCopied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
          </button>
        </div>

        {/* Быстрые предустановки */}
        <div className="grid grid-cols-8 gap-1">
          {[
            '#FFFFFF', '#F5F5F5', '#E0E0E0', '#D0D0D0',
            '#B0B0B0', '#808080', '#606060', '#404040',
            '#000000', '#FF0000', '#00FF00', '#0000FF',
            '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'
          ].map((color) => (
            <button
              key={color}
              onClick={() => handleInputChange(color)}
              disabled={disabled}
              className={`w-full h-8 rounded border-2 transition-all hover:scale-110 disabled:opacity-50 ${
                inputValue.toUpperCase() === color ? 'border-blue-400' : 'border-gray-600 hover:border-gray-400'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Отображение ошибок валидации */}
      {!validation.isValid && (
        <div className="mt-3 p-3 bg-red-900/20 border border-red-700 rounded-lg">
          <div className="text-sm text-red-400">
            {validation.errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </div>
        </div>
      )}

      {/* Отображение предупреждений */}
      {validation.warnings && validation.warnings.length > 0 && (
        <div className="mt-3 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="text-sm text-yellow-400">
            {validation.warnings.map((warning, index) => (
              <div key={index}>⚠️ {warning}</div>
            ))}
          </div>
        </div>
      )}

      {/* Дополнительная информация */}
      {previewColor && (
        <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
          <div className="text-xs text-gray-400 space-y-1">
            <div>Формат: {previewColor.hex}</div>
            <div>RGB: rgb({previewColor.rgb.r}, {previewColor.rgb.g}, {previewColor.rgb.b})</div>
            <div>HSL: hsl({previewColor.hsl.h}°, {previewColor.hsl.s}%, {previewColor.hsl.l}%)</div>
            <div>LRV: {previewColor.lrv}%</div>
          </div>
        </div>
      )}

      {/* Подсказки по формату */}
      <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700 rounded-lg">
        <div className="text-xs text-blue-300">
          <div className="font-medium mb-1">💡 Формат HEX:</div>
          <div>• Начинается с символа #</div>
          <div>• Содержит 6 символов (0-9, A-F)</div>
          <div>• Пример: #FF5733 или #ffffff</div>
        </div>
      </div>
    </div>
  );
};