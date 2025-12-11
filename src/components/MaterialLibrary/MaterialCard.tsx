/**
 * Компонент карточки материала
 */

import React from 'react';
import { Material } from '../../types/color';
import { createUnifiedColorFromHex } from '../../utils/colorConversion';

interface MaterialCardProps {
  material: Material;
  onSelect: (material: Material) => void;
  isSelected?: boolean;
  showDetails?: boolean;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  onSelect,
  isSelected = false,
  showDetails = true
}) => {
  const colorResult = createUnifiedColorFromHex(material.color);
  const unifiedColor = colorResult.success ? colorResult.data : null;

  const getCategoryIcon = (category: string) => {
    const icons = {
      paint: '🎨',
      wallpaper: '📜',
      stone: '🗿',
      wood: '🌳',
      metal: '⚙️',
      fabric: '🧵',
      ceramic: '🏺',
      concrete: '🏗️'
    };
    return icons[category as keyof typeof icons] || '📦';
  };

  const getLRVDescription = (lrv: number) => {
    if (lrv >= 70) return { text: 'Очень светлый', color: 'text-green-400' };
    if (lrv >= 50) return { text: 'Светлый', color: 'text-blue-400' };
    if (lrv >= 30) return { text: 'Средний', color: 'text-yellow-400' };
    if (lrv >= 10) return { text: 'Темный', color: 'text-orange-400' };
    return { text: 'Очень темный', color: 'text-red-400' };
  };

  const lrvInfo = getLRVDescription(material.lrv);

  return (
    <button
      onClick={() => onSelect(material)}
      className={`
        group w-full text-left p-4 rounded-xl border-2 transition-all duration-200 
        hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500
        ${isSelected 
          ? 'border-blue-500 bg-blue-500/10 shadow-lg scale-105' 
          : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
        }
      `}
    >
      <div className="space-y-3">
        {/* Заголовок с цветом */}
        <div className="flex items-center space-x-3">
          <div 
            className="w-12 h-12 rounded-lg border-2 border-gray-600 shadow-inner flex-shrink-0"
            style={{ backgroundColor: material.color }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getCategoryIcon(material.category)}</span>
              <h4 className={`font-semibold truncate transition-colors ${
                isSelected ? 'text-blue-300' : 'text-white group-hover:text-blue-300'
              }`}>
                {material.name}
              </h4>
            </div>
            {material.manufacturer && (
              <p className="text-xs text-gray-400 truncate">
                {material.manufacturer}
              </p>
            )}
          </div>
        </div>

        {/* Описание */}
        {showDetails && material.description && (
          <p className="text-sm text-gray-300 line-clamp-2">
            {material.description}
          </p>
        )}

        {/* Характеристики */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-400">LRV:</span>
              <span className={`font-medium ${lrvInfo.color}`}>
                {material.lrv}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Яркость:</span>
              <span className={`font-medium ${lrvInfo.color}`}>
                {lrvInfo.text}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-400">HEX:</span>
              <span className="font-mono text-white">
                {material.color}
              </span>
            </div>
            {unifiedColor && (
              <div className="flex justify-between">
                <span className="text-gray-400">RGB:</span>
                <span className="font-mono text-white text-xs">
                  {unifiedColor.rgb.r},{unifiedColor.rgb.g},{unifiedColor.rgb.b}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Теги */}
        {showDetails && material.tags && material.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {material.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {material.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-700 text-gray-400 text-xs rounded-full">
                +{material.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Индикатор выбора */}
        {isSelected && (
          <div className="flex items-center justify-center pt-2">
            <div className="flex items-center space-x-2 text-blue-400">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <span className="text-xs font-medium">Выбрано</span>
            </div>
          </div>
        )}

        {/* Рекомендации по освещению */}
        {showDetails && (
          <div className="pt-2 border-t border-gray-700">
            <div className="text-xs text-gray-400">
              💡 {material.lrv > 50 
                ? 'Хорошо отражает свет - подходит для экономии энергии'
                : material.lrv > 20
                ? 'Умеренное отражение - сбалансированное освещение'
                : 'Поглощает много света - потребуется больше источников'
              }
            </div>
          </div>
        )}
      </div>
    </button>
  );
};