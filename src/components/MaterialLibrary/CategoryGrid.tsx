/**
 * Компонент сетки категорий материалов
 */

import React from 'react';
import { MaterialCategory } from '../../types/color';
import { MATERIALS_BY_CATEGORY } from '../../data/materials';

interface CategoryGridProps {
  selectedCategory?: MaterialCategory;
  onCategorySelect: (category: MaterialCategory) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  selectedCategory,
  onCategorySelect
}) => {
  const categories = [
    {
      category: MaterialCategory.PAINT,
      name: 'Краски',
      icon: '🎨',
      description: 'Интерьерные и фасадные краски',
      color: 'from-blue-500 to-purple-600'
    },
    {
      category: MaterialCategory.WALLPAPER,
      name: 'Обои',
      icon: '📜',
      description: 'Текстурные и декоративные обои',
      color: 'from-green-500 to-teal-600'
    },
    {
      category: MaterialCategory.STONE,
      name: 'Камень',
      icon: '🗿',
      description: 'Натуральный и искусственный камень',
      color: 'from-gray-500 to-slate-600'
    },
    {
      category: MaterialCategory.WOOD,
      name: 'Дерево',
      icon: '🌳',
      description: 'Массив и шпонированные материалы',
      color: 'from-amber-500 to-orange-600'
    },
    {
      category: MaterialCategory.METAL,
      name: 'Металл',
      icon: '⚙️',
      description: 'Металлические покрытия и отделка',
      color: 'from-zinc-500 to-gray-600'
    },
    {
      category: MaterialCategory.FABRIC,
      name: 'Ткань',
      icon: '🧵',
      description: 'Текстильные покрытия стен',
      color: 'from-pink-500 to-rose-600'
    },
    {
      category: MaterialCategory.CERAMIC,
      name: 'Керамика',
      icon: '🏺',
      description: 'Плитка и керамические покрытия',
      color: 'from-red-500 to-pink-600'
    },
    {
      category: MaterialCategory.CONCRETE,
      name: 'Бетон',
      icon: '🏗️',
      description: 'Декоративные бетонные покрытия',
      color: 'from-stone-500 to-gray-600'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Категории материалов</h3>
        <div className="text-sm text-gray-400">
          {Object.keys(MATERIALS_BY_CATEGORY).length} категорий
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map(({ category, name, icon, description, color }) => {
          const materialsCount = MATERIALS_BY_CATEGORY[category]?.length || 0;
          const isSelected = selectedCategory === category;

          return (
            <button
              key={category}
              onClick={() => onCategorySelect(category)}
              className={`
                group relative p-4 rounded-xl border-2 transition-all duration-200 
                hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500
                ${isSelected 
                  ? 'border-blue-500 bg-blue-500/10 shadow-lg scale-105' 
                  : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                }
              `}
            >
              {/* Градиентный фон */}
              <div className={`
                absolute inset-0 rounded-xl bg-gradient-to-br ${color} opacity-0 
                group-hover:opacity-10 transition-opacity duration-200
                ${isSelected ? 'opacity-20' : ''}
              `} />

              {/* Содержимое */}
              <div className="relative space-y-3">
                <div className="text-3xl">{icon}</div>
                
                <div className="text-left">
                  <h4 className={`font-semibold transition-colors ${
                    isSelected ? 'text-blue-300' : 'text-white group-hover:text-blue-300'
                  }`}>
                    {name}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                    {description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    {materialsCount} материалов
                  </span>
                  {isSelected && (
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  )}
                </div>
              </div>

              {/* Индикатор выбора */}
              {isSelected && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Информация о выбранной категории */}
      {selectedCategory && (
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">
              {categories.find(c => c.category === selectedCategory)?.icon}
            </div>
            <div>
              <h4 className="font-semibold text-blue-300">
                {categories.find(c => c.category === selectedCategory)?.name}
              </h4>
              <p className="text-sm text-blue-200">
                {categories.find(c => c.category === selectedCategory)?.description}
              </p>
              <p className="text-xs text-blue-400 mt-1">
                Доступно материалов: {MATERIALS_BY_CATEGORY[selectedCategory]?.length || 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};