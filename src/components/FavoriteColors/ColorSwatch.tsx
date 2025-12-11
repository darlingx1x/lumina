/**
 * Компонент образца цвета
 */

import React from 'react';
import { UnifiedColor } from '../../types/color';
import { getContrastColor } from '../../utils/colorConversion';

interface ColorSwatchProps {
  color: UnifiedColor;
  name?: string;
  onClick?: () => void;
  onDoubleClick?: () => void;
  isSelected?: boolean;
  showName?: boolean;
  showHex?: boolean;
  showLRV?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  color,
  name,
  onClick,
  onDoubleClick,
  isSelected = false,
  showName = false,
  showHex = false,
  showLRV = false,
  size = 'md',
  className = ''
}) => {
  const contrastColor = getContrastColor(color);
  
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className={`group relative ${className}`}>
      {/* Основной образец цвета */}
      <button
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        className={`
          ${sizeClasses[size]} rounded-xl border-2 transition-all duration-200 
          hover:scale-110 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500
          ${isSelected 
            ? 'border-blue-400 shadow-lg scale-105 ring-2 ring-blue-400' 
            : 'border-gray-600 hover:border-gray-400'
          }
        `}
        style={{ backgroundColor: color.hex }}
        title={`${name || color.hex} • LRV: ${color.lrv}%`}
      >
        {/* Индикатор выбора */}
        {isSelected && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              className="w-4 h-4 rounded-full border-2"
              style={{ 
                backgroundColor: contrastColor.hex,
                borderColor: color.hex
              }}
            />
          </div>
        )}

        {/* Отображение LRV внутри образца */}
        {showLRV && size !== 'sm' && (
          <div 
            className={`absolute bottom-1 right-1 px-1 py-0.5 rounded text-xs font-medium ${textSizeClasses[size]}`}
            style={{ 
              color: contrastColor.hex,
              backgroundColor: `${color.hex}CC` // Полупрозрачный фон
            }}
          >
            {color.lrv}%
          </div>
        )}
      </button>

      {/* Название цвета */}
      {showName && name && (
        <div className="mt-2 text-center">
          <div className={`font-medium text-white truncate ${textSizeClasses[size]}`}>
            {name}
          </div>
        </div>
      )}

      {/* HEX код */}
      {showHex && (
        <div className="mt-1 text-center">
          <div className={`font-mono text-gray-400 ${textSizeClasses[size]}`}>
            {color.hex}
          </div>
        </div>
      )}

      {/* Дополнительная информация при наведении */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
        <div className="bg-gray-900 border border-gray-600 rounded-lg p-3 shadow-lg min-w-48">
          <div className="text-sm font-medium text-white mb-2">
            {name || 'Цвет'}
          </div>
          <div className="text-xs text-gray-300 space-y-1">
            <div className="flex justify-between">
              <span>HEX:</span>
              <span className="font-mono">{color.hex}</span>
            </div>
            <div className="flex justify-between">
              <span>RGB:</span>
              <span className="font-mono">{color.rgb.r}, {color.rgb.g}, {color.rgb.b}</span>
            </div>
            <div className="flex justify-between">
              <span>HSL:</span>
              <span className="font-mono">{color.hsl.h}°, {color.hsl.s}%, {color.hsl.l}%</span>
            </div>
            <div className="flex justify-between">
              <span>LRV:</span>
              <span className="font-mono">{color.lrv}%</span>
            </div>
          </div>
          
          {/* Рекомендации по освещению */}
          <div className="mt-2 pt-2 border-t border-gray-700">
            <div className="text-xs text-gray-400">
              💡 {color.lrv > 50 
                ? 'Хорошо отражает свет'
                : color.lrv > 20
                ? 'Умеренное отражение'
                : 'Поглощает много света'
              }
            </div>
          </div>
        </div>
        
        {/* Стрелка тултипа */}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2">
          <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-600"></div>
        </div>
      </div>

      {/* Эффект при клике */}
      {onClick && (
        <div className="absolute inset-0 rounded-xl pointer-events-none">
          <div className="w-full h-full rounded-xl transition-all duration-150 group-active:bg-white group-active:opacity-20" />
        </div>
      )}
    </div>
  );
};