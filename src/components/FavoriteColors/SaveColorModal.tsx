/**
 * Модал для сохранения цвета в избранное
 */

import React, { useState, useEffect } from 'react';
import { Save, X, Palette } from 'lucide-react';
import { UnifiedColor } from '../../types/color';

interface SaveColorModalProps {
  color: UnifiedColor;
  existingName?: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

export const SaveColorModal: React.FC<SaveColorModalProps> = ({
  color,
  existingName,
  onSave,
  onCancel
}) => {
  const [name, setName] = useState(existingName || '');
  const [isValid, setIsValid] = useState(false);

  // Предложения названий на основе цвета
  const generateColorName = (color: UnifiedColor): string => {
    const { hsl, lrv } = color;
    
    // Определяем базовый оттенок
    let hueBase = '';
    if (hsl.s < 10) {
      // Ахроматические цвета
      if (lrv > 80) hueBase = 'Белый';
      else if (lrv > 60) hueBase = 'Светло-серый';
      else if (lrv > 40) hueBase = 'Серый';
      else if (lrv > 20) hueBase = 'Темно-серый';
      else hueBase = 'Черный';
    } else {
      // Хроматические цвета
      if (hsl.h >= 0 && hsl.h < 30) hueBase = 'Красный';
      else if (hsl.h < 60) hueBase = 'Оранжевый';
      else if (hsl.h < 90) hueBase = 'Желтый';
      else if (hsl.h < 150) hueBase = 'Зеленый';
      else if (hsl.h < 210) hueBase = 'Голубой';
      else if (hsl.h < 270) hueBase = 'Синий';
      else if (hsl.h < 330) hueBase = 'Фиолетовый';
      else hueBase = 'Красный';
    }
    
    // Добавляем модификаторы
    let modifier = '';
    if (hsl.s > 10) {
      if (hsl.l > 80) modifier = 'Светлый ';
      else if (hsl.l < 30) modifier = 'Темный ';
      else if (hsl.s > 70) modifier = 'Яркий ';
      else if (hsl.s < 30) modifier = 'Приглушенный ';
    }
    
    return modifier + hueBase;
  };

  const suggestedNames = [
    generateColorName(color),
    `Цвет ${color.hex}`,
    `LRV ${color.lrv}%`,
    `Проект ${new Date().toLocaleDateString()}`
  ];

  useEffect(() => {
    setIsValid(name.trim().length >= 2 && name.trim().length <= 50);
  }, [name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onSave(name.trim());
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setName(suggestion);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-600 rounded-xl shadow-xl max-w-md w-full">
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <Palette className="w-6 h-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">
              {existingName ? 'Редактировать цвет' : 'Сохранить в избранное'}
            </h3>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Содержимое */}
        <div className="p-6 space-y-6">
          {/* Предпросмотр цвета */}
          <div className="flex items-center space-x-4">
            <div 
              className="w-16 h-16 rounded-xl border-2 border-gray-600 shadow-inner"
              style={{ backgroundColor: color.hex }}
            />
            <div className="flex-1">
              <div className="text-sm font-medium text-white mb-1">
                {color.hex}
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <div>RGB: {color.rgb.r}, {color.rgb.g}, {color.rgb.b}</div>
                <div>HSL: {color.hsl.h}°, {color.hsl.s}%, {color.hsl.l}%</div>
                <div>LRV: {color.lrv}%</div>
              </div>
            </div>
          </div>

          {/* Форма ввода названия */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Название цвета
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Введите название..."
                maxLength={50}
                className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                  isValid 
                    ? 'border-gray-600 focus:ring-blue-500' 
                    : name.length > 0 
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-600 focus:ring-blue-500'
                }`}
                autoFocus
              />
              <div className="flex justify-between mt-2">
                <div className="text-xs text-gray-500">
                  {name.length}/50 символов
                </div>
                {!isValid && name.length > 0 && (
                  <div className="text-xs text-red-400">
                    Название должно содержать от 2 до 50 символов
                  </div>
                )}
              </div>
            </div>

            {/* Предложения названий */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Предложения
              </label>
              <div className="grid grid-cols-2 gap-2">
                {suggestedNames.map((suggestion, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded-lg transition-colors text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                disabled={!isValid}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <Save size={16} />
                <span>{existingName ? 'Сохранить изменения' : 'Добавить в избранное'}</span>
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Отмена
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};