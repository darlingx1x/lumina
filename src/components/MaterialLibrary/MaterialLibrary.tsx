/**
 * Главный компонент библиотеки материалов
 */

import React, { useState, useCallback } from 'react';
import { Material, MaterialCategory, UnifiedColor } from '../../types/color';
import { createUnifiedColorFromHex } from '../../utils/colorConversion';
import { CategoryGrid } from './CategoryGrid';
import { MaterialGrid } from './MaterialGrid';
import { SearchBar } from './SearchBar';

interface MaterialLibraryProps {
  onMaterialSelect: (color: UnifiedColor, material: Material) => void;
  onClose?: () => void;
  selectedMaterial?: Material;
}

type ViewMode = 'categories' | 'category' | 'search';

export const MaterialLibrary: React.FC<MaterialLibraryProps> = ({
  onMaterialSelect,
  onClose,
  selectedMaterial
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('categories');
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Material[]>([]);

  // Обработка выбора категории
  const handleCategorySelect = useCallback((category: MaterialCategory) => {
    setSelectedCategory(category);
    setViewMode('category');
    setSearchQuery('');
  }, []);

  // Обработка выбора материала
  const handleMaterialSelect = useCallback((material: Material) => {
    const colorResult = createUnifiedColorFromHex(material.color);
    if (colorResult.success) {
      onMaterialSelect(colorResult.data, material);
    }
  }, [onMaterialSelect]);

  // Обработка поиска
  const handleSearch = useCallback((query: string, results: Material[]) => {
    setSearchQuery(query);
    setSearchResults(results);
    setViewMode('search');
  }, []);

  // Очистка поиска
  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
    setViewMode('categories');
  }, []);

  // Возврат к категориям
  const handleBackToCategories = useCallback(() => {
    setSelectedCategory(null);
    setViewMode('categories');
    setSearchQuery('');
  }, []);

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Библиотека материалов</h2>
          <p className="text-gray-400 mt-1">
            Выберите материал с реальными характеристиками отражения света
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Закрыть"
          >
            ✕
          </button>
        )}
      </div>

      {/* Поиск */}
      <SearchBar
        onSearch={handleSearch}
        onClear={handleClearSearch}
        placeholder="Поиск по названию, производителю или тегам..."
        showPopular={viewMode === 'categories'}
      />

      {/* Навигационные крошки */}
      {(viewMode === 'category' || viewMode === 'search') && (
        <div className="flex items-center space-x-2 text-sm">
          <button
            onClick={handleBackToCategories}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Все категории
          </button>
          {viewMode === 'category' && selectedCategory && (
            <>
              <span className="text-gray-500">/</span>
              <span className="text-gray-300">
                {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
              </span>
            </>
          )}
          {viewMode === 'search' && searchQuery && (
            <>
              <span className="text-gray-500">/</span>
              <span className="text-gray-300">
                Поиск: "{searchQuery}"
              </span>
            </>
          )}
        </div>
      )}

      {/* Основной контент */}
      <div className="min-h-96">
        {viewMode === 'categories' && (
          <CategoryGrid
            selectedCategory={selectedCategory || undefined}
            onCategorySelect={handleCategorySelect}
          />
        )}

        {viewMode === 'category' && selectedCategory && (
          <MaterialGrid
            category={selectedCategory}
            onMaterialSelect={handleMaterialSelect}
            onBack={handleBackToCategories}
            selectedMaterial={selectedMaterial}
            searchQuery=""
          />
        )}

        {viewMode === 'search' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                Результаты поиска
              </h3>
              <div className="text-sm text-gray-400">
                Найдено: {searchResults.length} материалов
              </div>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {searchResults.map((material) => (
                  <div key={material.id}>
                    <button
                      onClick={() => handleMaterialSelect(material)}
                      className={`
                        group w-full text-left p-4 rounded-xl border-2 transition-all duration-200 
                        hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500
                        ${selectedMaterial?.id === material.id
                          ? 'border-blue-500 bg-blue-500/10 shadow-lg scale-105' 
                          : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                        }
                      `}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <div 
                          className="w-12 h-12 rounded-lg border-2 border-gray-600 shadow-inner"
                          style={{ backgroundColor: material.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-white truncate">
                            {material.name}
                          </h4>
                          <p className="text-xs text-gray-400 truncate">
                            {material.manufacturer}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-300 mb-2 line-clamp-2">
                        {material.description}
                      </div>
                      
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">LRV: {material.lrv}%</span>
                        <span className="text-gray-400">{material.color}</span>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h4 className="text-lg font-semibold text-white mb-2">
                  Материалы не найдены
                </h4>
                <p className="text-gray-400 mb-4">
                  По запросу "{searchQuery}" ничего не найдено
                </p>
                <button
                  onClick={handleClearSearch}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Очистить поиск
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Информация о выбранном материале */}
      {selectedMaterial && (
        <div className="mt-6 p-4 bg-green-900/20 border border-green-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <div 
              className="w-8 h-8 rounded border border-gray-600"
              style={{ backgroundColor: selectedMaterial.color }}
            />
            <div>
              <h4 className="font-semibold text-green-300">
                Выбран материал: {selectedMaterial.name}
              </h4>
              <p className="text-sm text-green-200">
                {selectedMaterial.manufacturer} • LRV: {selectedMaterial.lrv}% • {selectedMaterial.color}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Подсказки */}
      <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-300 mb-2">💡 Советы по выбору</h4>
        <div className="text-xs text-blue-200 space-y-1">
          <div>• LRV (Light Reflectance Value) показывает, сколько света отражает материал</div>
          <div>• Светлые материалы (LRV &gt; 50%) экономят энергию на освещении</div>
          <div>• Темные материалы (LRV &lt; 20%) создают уютную атмосферу, но требуют больше света</div>
          <div>• Используйте поиск для быстрого нахождения нужного материала</div>
        </div>
      </div>
    </div>
  );
};