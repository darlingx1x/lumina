/**
 * Компонент сетки материалов в категории
 */

import React, { useState, useMemo } from 'react';
import { ArrowLeft, Filter, SortAsc, SortDesc } from 'lucide-react';
import { Material, MaterialCategory } from '../../types/color';
import { getMaterialsByCategory } from '../../data/materials';
import { MaterialCard } from './MaterialCard';

interface MaterialGridProps {
  category: MaterialCategory;
  onMaterialSelect: (material: Material) => void;
  onBack: () => void;
  selectedMaterial?: Material;
  searchQuery?: string;
}

type SortOption = 'name' | 'lrv-asc' | 'lrv-desc' | 'manufacturer';

export const MaterialGrid: React.FC<MaterialGridProps> = ({
  category,
  onMaterialSelect,
  onBack,
  selectedMaterial,
  searchQuery = ''
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [filterByLRV, setFilterByLRV] = useState<'all' | 'light' | 'medium' | 'dark'>('all');

  const allMaterials = getMaterialsByCategory(category);

  // Фильтрация и сортировка материалов
  const filteredAndSortedMaterials = useMemo(() => {
    let materials = [...allMaterials];

    // Поиск по запросу
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      materials = materials.filter(material =>
        material.name.toLowerCase().includes(query) ||
        material.description?.toLowerCase().includes(query) ||
        material.manufacturer?.toLowerCase().includes(query) ||
        material.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Фильтрация по LRV
    if (filterByLRV !== 'all') {
      materials = materials.filter(material => {
        switch (filterByLRV) {
          case 'light': return material.lrv >= 50;
          case 'medium': return material.lrv >= 20 && material.lrv < 50;
          case 'dark': return material.lrv < 20;
          default: return true;
        }
      });
    }

    // Сортировка
    materials.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'lrv-asc':
          return a.lrv - b.lrv;
        case 'lrv-desc':
          return b.lrv - a.lrv;
        case 'manufacturer':
          return (a.manufacturer || '').localeCompare(b.manufacturer || '');
        default:
          return 0;
      }
    });

    return materials;
  }, [allMaterials, searchQuery, sortBy, filterByLRV]);

  const getCategoryName = (cat: MaterialCategory) => {
    const names = {
      paint: 'Краски',
      wallpaper: 'Обои',
      stone: 'Камень',
      wood: 'Дерево',
      metal: 'Металл',
      fabric: 'Ткань',
      ceramic: 'Керамика',
      concrete: 'Бетон'
    };
    return names[cat] || cat;
  };

  const getCategoryIcon = (cat: MaterialCategory) => {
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
    return icons[cat] || '📦';
  };

  return (
    <div className="space-y-6">
      {/* Заголовок с навигацией */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Назад к категориям"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{getCategoryIcon(category)}</span>
            <div>
              <h3 className="text-xl font-semibold text-white">
                {getCategoryName(category)}
              </h3>
              <p className="text-sm text-gray-400">
                {filteredAndSortedMaterials.length} из {allMaterials.length} материалов
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Фильтры и сортировка */}
      <div className="flex flex-wrap items-center gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
        {/* Сортировка */}
        <div className="flex items-center space-x-2">
          <SortAsc size={16} className="text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="name">По названию</option>
            <option value="lrv-desc">По LRV (убыв.)</option>
            <option value="lrv-asc">По LRV (возр.)</option>
            <option value="manufacturer">По производителю</option>
          </select>
        </div>

        {/* Фильтр по яркости */}
        <div className="flex items-center space-x-2">
          <Filter size={16} className="text-gray-400" />
          <select
            value={filterByLRV}
            onChange={(e) => setFilterByLRV(e.target.value as typeof filterByLRV)}
            className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">Все материалы</option>
            <option value="light">Светлые (LRV ≥ 50%)</option>
            <option value="medium">Средние (LRV 20-50%)</option>
            <option value="dark">Темные (LRV &lt; 20%)</option>
          </select>
        </div>

        {/* Статистика */}
        <div className="ml-auto text-xs text-gray-400">
          {searchQuery && (
            <span>Поиск: "{searchQuery}" • </span>
          )}
          Найдено: {filteredAndSortedMaterials.length}
        </div>
      </div>

      {/* Сетка материалов */}
      {filteredAndSortedMaterials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAndSortedMaterials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              onSelect={onMaterialSelect}
              isSelected={selectedMaterial?.id === material.id}
              showDetails={true}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h4 className="text-lg font-semibold text-white mb-2">
            Материалы не найдены
          </h4>
          <p className="text-gray-400 mb-4">
            {searchQuery 
              ? `По запросу "${searchQuery}" в категории "${getCategoryName(category)}" ничего не найдено`
              : `В категории "${getCategoryName(category)}" нет материалов с выбранными фильтрами`
            }
          </p>
          <div className="space-x-3">
            {searchQuery && (
              <button
                onClick={() => window.location.reload()} // Простой способ сбросить поиск
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Очистить поиск
              </button>
            )}
            <button
              onClick={() => {
                setSortBy('name');
                setFilterByLRV('all');
              }}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              Сбросить фильтры
            </button>
          </div>
        </div>
      )}

      {/* Информация о выбранном материале */}
      {selectedMaterial && (
        <div className="fixed bottom-4 right-4 max-w-sm p-4 bg-gray-800 border border-gray-600 rounded-lg shadow-lg">
          <div className="flex items-center space-x-3 mb-3">
            <div 
              className="w-8 h-8 rounded border border-gray-600"
              style={{ backgroundColor: selectedMaterial.color }}
            />
            <div>
              <h5 className="font-semibold text-white">{selectedMaterial.name}</h5>
              <p className="text-xs text-gray-400">{selectedMaterial.manufacturer}</p>
            </div>
          </div>
          <div className="text-xs text-gray-300 space-y-1">
            <div>LRV: {selectedMaterial.lrv}%</div>
            <div>Цвет: {selectedMaterial.color}</div>
          </div>
        </div>
      )}
    </div>
  );
};