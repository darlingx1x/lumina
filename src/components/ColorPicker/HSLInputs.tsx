/**
 * Компонент для ввода HSL значений
 */

import React, { useCallback } from 'react';
import { HSLColor } from '../../types/color';
import { validateHSL } from '../../utils/colorValidation';
import { hslToRgb } from '../../utils/colorConversion';

interface HSLInputsProps {
  hsl: HSLColor;
  onChange: (hsl: HSLColor) => void;
  disabled?: boolean;
}

export const HSLInputs: React.FC<HSLInputsProps> = ({ hsl, onChange, disabled = false }) => {
  const validation = validateHSL(hsl);
  const rgb = hslToRgb(hsl);

  const handleSliderChange = useCallback((component: keyof HSLColor, value: number) => {
    const newHsl = { ...hsl, [component]: Math.round(value) };
    onChange(newHsl);
  }, [hsl, onChange]);

  const handleInputChange = useCallback((component: keyof HSLColor, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      let clampedValue: number;
      
      switch (component) {
        case 'h':
          clampedValue = Math.max(0, Math.min(360, numValue));
          break;
        case 's':
        case 'l':
          clampedValue = Math.max(0, Math.min(100, numValue));
          break;
        default:
          clampedValue = numValue;
      }
      
      const newHsl = { ...hsl, [component]: clampedValue };
      onChange(newHsl);
    }
  }, [hsl, onChange]);

  const HSLSlider: React.FC<{
    label: string;
    component: keyof HSLColor;
    unit: string;
    max: number;
    background: string;
  }> = ({ label, component, unit, max, background }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <div className="flex items-center space-x-1">
          <input
            type="number"
            min="0"
            max={max}
            step={component === 'h' ? '1' : '0.1'}
            value={hsl[component]}
            onChange={(e) => handleInputChange(component, e.target.value)}
            disabled={disabled}
            className="w-16 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white text-center focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
          />
          <span className="text-xs text-gray-400">{unit}</span>
        </div>
      </div>
      
      <div className="relative">
        <input
          type="range"
          min="0"
          max={max}
          step={component === 'h' ? '1' : '0.1'}
          value={hsl[component]}
          onChange={(e) => handleSliderChange(component, parseFloat(e.target.value))}
          disabled={disabled}
          className="w-full h-2 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed"
          style={{ background }}
        />
        <div 
          className="absolute top-0 w-4 h-4 bg-white border-2 border-gray-800 rounded-full shadow-lg pointer-events-none transform -translate-y-1"
          style={{ 
            left: `calc(${(hsl[component] / max) * 100}% - 8px)`,
          }}
        />
      </div>
    </div>
  );

  // Генерация градиентов для слайдеров
  const hueGradient = 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)';
  
  const saturationGradient = `linear-gradient(to right, 
    hsl(${hsl.h}, 0%, ${hsl.l}%), 
    hsl(${hsl.h}, 100%, ${hsl.l}%)
  )`;
  
  const lightnessGradient = `linear-gradient(to right, 
    hsl(${hsl.h}, ${hsl.s}%, 0%), 
    hsl(${hsl.h}, ${hsl.s}%, 50%), 
    hsl(${hsl.h}, ${hsl.s}%, 100%)
  )`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">HSL</h3>
        <div 
          className="w-8 h-8 rounded border border-gray-600 shadow-inner"
          style={{ backgroundColor: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` }}
          title={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`}
        />
      </div>

      <div className="space-y-4">
        <HSLSlider 
          label="Оттенок" 
          component="h" 
          unit="°" 
          max={360} 
          background={hueGradient}
        />
        
        <HSLSlider 
          label="Насыщенность" 
          component="s" 
          unit="%" 
          max={100} 
          background={saturationGradient}
        />
        
        <HSLSlider 
          label="Яркость" 
          component="l" 
          unit="%" 
          max={100} 
          background={lightnessGradient}
        />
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
          <div>Формат: hsl({hsl.h}°, {hsl.s}%, {hsl.l}%)</div>
          <div>RGB: rgb({rgb.r}, {rgb.g}, {rgb.b})</div>
          <div className="flex items-center space-x-2">
            <span>Цветовой круг:</span>
            <div 
              className="w-4 h-4 rounded-full border border-gray-600"
              style={{ backgroundColor: `hsl(${hsl.h}, 100%, 50%)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};