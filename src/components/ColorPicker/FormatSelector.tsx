/**
 * Компонент для переключения между цветовыми форматами
 */

import React from 'react';
import { ColorFormat } from '../../types/color';

interface FormatSelectorProps {
  currentFormat: ColorFormat;
  onChange: (format: ColorFormat) => void;
  disabled?: boolean;
}

export const FormatSelector: React.FC<FormatSelectorProps> = ({ 
  currentFormat, 
  onChange, 
  disabled = false 
}) => {
  const formats: Array<{ value: ColorFormat; label: string; description: string }> = [
    { 
      value: 'rgb', 
      label: 'RGB', 
      description: 'Красный, Зеленый, Синий (0-255)' 
    },
    { 
      value: 'hsl', 
      label: 'HSL', 
      description: 'Оттенок, Насыщенность, Яркость' 
    },
    { 
      value: 'hex', 
      label: 'HEX', 
      description: 'Шестнадцатеричный формат (#RRGGBB)' 
    }
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-white">Формат цвета</h3>
      
      <div className="grid grid-cols-3 gap-2">
        {formats.map((format) => (
          <button
            key={format.value}
            onClick={() => onChange(format.value)}
            disabled={disabled}
            className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 
              border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900
              disabled:opacity-50 disabled:cursor-not-allowed
              ${currentFormat === format.value
                ? 'bg-blue-600 border-blue-500 text-white shadow-lg transform scale-105'
                : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500 hover:text-white'
              }
            `}
            title={format.description}
          >
            {format.label}
          </button>
        ))}
      </div>

      {/* Описание текущего формата */}
      <div className="p-3 bg-gray-800/50 rounded-lg">
        <div className="text-xs text-gray-400">
          <div className="font-medium text-gray-300 mb-1">
            {formats.find(f => f.value === currentFormat)?.label}
          </div>
          <div>
            {formats.find(f => f.value === currentFormat)?.description}
          </div>
        </div>
      </div>

      {/* Дополнительная информация о форматах */}
      <div className="space-y-2">
        <details className="group">
          <summary className="cursor-pointer text-xs text-blue-400 hover:text-blue-300 select-none">
            ℹ️ Подробнее о форматах
          </summary>
          <div className="mt-2 p-3 bg-gray-800/30 rounded-lg text-xs text-gray-400 space-y-2">
            <div>
              <span className="font-medium text-red-400">RGB:</span> Аддитивная модель, используется в мониторах и веб-дизайне
            </div>
            <div>
              <span className="font-medium text-purple-400">HSL:</span> Интуитивная модель для художников и дизайнеров
            </div>
            <div>
              <span className="font-medium text-green-400">HEX:</span> Компактная запись RGB в шестнадцатеричном виде
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};