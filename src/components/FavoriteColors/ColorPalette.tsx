/**
 * Компонент палитры избранных цветов
 */

import React, { useState } from 'react';
import { Heart, Trash2, Edit3, Plus } from 'lucide-react';
import { FavoriteColor, UnifiedColor } from '../../types/color';
import { useFavoriteColors } from '../../hooks/useColorState';
import { ColorSwatch } from './ColorSwatch';
import { SaveColorModal } from './SaveColorModal';

interface ColorPaletteProps {
  onColorSelect: (color: UnifiedColor) => void;
  currentColor?: UnifiedColor;
  showAddButton?: boolean;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({
  onColorSelect,
  currentColor,
  showAddButton = true
}) => {
  const { favorites, isLoading, addFavorite, removeFavorite, isFavorite } = useFavoriteColors();
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [editingColor, setEditingColor] = useState<FavoriteColor | null>(null);

  const handleAddToFavorites = () => {
    if (currentColor) {
      setShowSaveModal(true);
    }
  };

  const handleSaveColor = (name: string) => {
    if (currentColor) {
      const favoriteColor: FavoriteColor = {
        ...currentColor,
        id: Date.now().toString(),
        name,
        createdAt: new Date()
      };
      addFavorite(favoriteColor);
      setShowSaveModal(false);
    }
  };

  const handleEditColor = (favorite: FavoriteColor) => {
    setEditingColor(favorite);
    setShowSaveModal(true);
  };

  const handleDeleteColor = (index: number) => {
    if (window.confirm('Удалить этот цвет из избранного?')) {
      removeFavorite(index);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full" />
        <span className="ml-2 text-gray-400">Загрузка избранных цветов...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Heart className="w-5 h-5 text-red-400" />
          <h3 className="text-lg font-semibold text-white">Избранные цвета</h3>
          <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full">
            {favorites.length}
          </span>
        </div>
        
        {showAddButton && currentColor && !isFavorite(currentColor) && (
          <button
            onClick={handleAddToFavorites}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
            title="Добавить текущий цвет в избранное"
          >
            <Plus size={16} />
            <span>Добавить</span>
          </button>
        )}
      </div>

      {/* Палитра цветов */}
      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {favorites.map((favorite, index) => (
            <div key={favorite.id} className="group relative">
              <ColorSwatch
                color={favorite}
                name={favorite.name}
                onClick={() => onColorSelect(favorite)}
                isSelected={currentColor?.hex === favorite.hex}
                showName={true}
              />
              
              {/* Действия при наведении */}
              <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                <button
                  onClick={() => handleEditColor(favorite)}
                  className="p-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-colors"
                  title="Редактировать название"
                >
                  <Edit3 size={12} />
                </button>
                <button
                  onClick={() => handleDeleteColor(index)}
                  className="p-1 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-colors"
                  title="Удалить из избранного"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Heart className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h4 className="text-lg font-semibold text-gray-400 mb-2">
            Нет избранных цветов
          </h4>
          <p className="text-gray-500 mb-4">
            Добавьте цвета в избранное для быстрого доступа
          </p>
          {showAddButton && currentColor && (
            <button
              onClick={handleAddToFavorites}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Добавить текущий цвет
            </button>
          )}
        </div>
      )}

      {/* Информация о текущем цвете */}
      {currentColor && isFavorite(currentColor) && (
        <div className="p-3 bg-green-900/20 border border-green-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <Heart className="w-4 h-4 text-green-400 fill-current" />
            <span className="text-sm text-green-300">
              Этот цвет уже в избранном
            </span>
          </div>
        </div>
      )}

      {/* Советы */}
      <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-blue-300 mb-2">💡 Советы</h4>
        <div className="text-xs text-blue-200 space-y-1">
          <div>• Сохраняйте понравившиеся цвета для использования в других проектах</div>
          <div>• Давайте цветам понятные названия для легкого поиска</div>
          <div>• Избранные цвета сохраняются в браузере автоматически</div>
        </div>
      </div>

      {/* Модал сохранения цвета */}
      {showSaveModal && currentColor && (
        <SaveColorModal
          color={currentColor}
          existingName={editingColor?.name}
          onSave={handleSaveColor}
          onCancel={() => {
            setShowSaveModal(false);
            setEditingColor(null);
          }}
        />
      )}
    </div>
  );
};