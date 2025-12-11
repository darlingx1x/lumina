/**
 * Компонент для ввода RGB значений
 */

import React, { useCallback } from 'react';
import { RGBColor } from '../../types/color';
import { validateRGB } from '../../utils/colorValidation';

interface RGBInputsProps {
  rgb: RGBColor;
  onChange: (rgb: RGBColor) => void;
  disabled?: boolean;
}

export const RGBInputs: React.FC<RGBInputsProps> = ({ rgb, onChange, disabled = false }) => {
  const validation = validateRGB(rgb);

  const handleSliderChange = useCallback((component: keyof RGBColor, value: number) => {
    const newRgb = { ...rgb, [component]: Math.round(value) };
    onChange(newRgb);
  }, [rgb, onChange]);

  const handleInputChange = useCallback((component: keyof RGBColor, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(0, Math.min(255, numValue));
      const newRgb = { ...rgb, [component]: clampedValue };
      onChange(newRgb);
    }
  }, [rgb, onChange]);

  const RGBSlider: React.FC<{
    label: string;
    component: keyof RGBColor;
    color: string;
  }> = ({ label, component, color }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <input
          type="number"
          min="0"
          max="255"
          value={rgb[component]}
          onChange={(e) => handleInputChange(component, e.target.value)}
          disabled={disabled}
          className="w-16 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white text-center focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
      </div>
      
      <div className="relative">
        <input
          type="range"
          min="0"
          max="255"
          value={rgb[component]}
          onChange={(e) => handleSliderChange(component, parseInt(e.target.value, 10))}
          disabled={disabled}
          className={`w-full h-2 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed slider-${component.toLowerCase()}`}
          style={{
            background: component === 'r' 
              ? `linear-gradient(to right, rgb(0,${rgb.g},${rgb.b}), rgb(255,${rgb.g},${rgb.b}))`
              : component === 'g'
              ? `linear-gradient(to right, rgb(${rgb.r},0,${rgb.b}), rgb(${rgb.r},255,${rgb.b}))`
              : `linear-gradient(to right, rgb(${rgb.r},${rgb.g},0), rgb(${rgb.r},${rgb.g},255))`
          }}
        />
        <div 
          className="absolute top-0 w-4 h-4 bg-white border-2 border-gray-800 rounded-full shadow-lg pointer-events-none transform -translate-y-1"
          style={{ 
            left: `calc(${(rgb[component] / 255) * 100}% - 8px)`,
            borderColor: color
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">RGB</h3>
        <div 
          className="w-8 h-8 rounded border border-gray-600 shadow-inner"
          style={{ backgroundColor: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` }}
          title={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`}
        />
      </div>

      <div className="space-y-4">
        <RGBSlider label="Красный" component="r" color="#ef4444" />
        <RGBSlider label="Зеленый" component="g" color="#10b981" />
        <RGBSlider label="Синий" component="b" color="#3b82f6" />
      </div>

      {/* Отображение ошибок валидации */}
      {!validation.isValid && (
        <div className="mt-3 p-2 bg-red-900/20 border border-red-700 rounded-lg">
          <div className="text-sm text-red-400">
            {validation.errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </div>
        </div>
      )}

      {/* Отображение предупреждений */}
      {validation.warnings && validation.warnings.length > 0 && (
        <div className="mt-3 p-2 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="text-sm text-yellow-400">
            {validation.warnings.map((warning, index) => (
              <div key={index}>⚠️ {warning}</div>
            ))}
          </div>
        </div>
      )}

      {/* Дополнительная информация */}
      <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
        <div className="text-xs text-gray-400 space-y-1">
          <div>Формат: rgb({rgb.r}, {rgb.g}, {rgb.b})</div>
          <div>HEX: #{rgb.r.toString(16).padStart(2, '0').toUpperCase()}{rgb.g.toString(16).padStart(2, '0').toUpperCase()}{rgb.b.toString(16).padStart(2, '0').toUpperCase()}</div>
        </div>
      </div>
    </div>
  );
};