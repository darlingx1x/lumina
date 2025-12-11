/**
 * Компонент живого предпросмотра цвета
 */

import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Check, X, RotateCcw } from 'lucide-react';
import { UnifiedColor } from '../../types/color';
import { useColorPreview } from '../../hooks/useColorState';

interface LivePreviewProps {
  originalColor: UnifiedColor;
  previewColor?: UnifiedColor;
  onPreviewStart: (color: UnifiedColor) => void;
  onPreviewEnd: () => void;
  onApplyPreview: () => void;
  isPreviewActive?: boolean;
  showControls?: boolean;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  originalColor,
  previewColor,
  onPreviewStart,
  onPreviewEnd,
  onApplyPreview,
  isPreviewActive = false,
  showControls = true
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const [previewMode, setPreviewMode] = useState<'hover' | 'locked' | 'off'>('hover');

  // Автоматическое управление предпросмотром при наведении
  useEffect(() => {
    if (previewMode === 'hover' && previewColor) {
      if (isHovering) {
        onPreviewStart(previewColor);
      } else {
        onPreviewEnd();
      }
    }
  }, [isHovering, previewMode, previewColor, onPreviewStart, onPreviewEnd]);

  const handleTogglePreviewMode = () => {
    switch (previewMode) {
      case 'off':
        setPreviewMode('hover');
        break;
      case 'hover':
        setPreviewMode('locked');
        if (previewColor) {
          onPreviewStart(previewColor);
        }
        break;
      case 'locked':
        setPreviewMode('off');
        onPreviewEnd();
        break;
    }
  };

  const handleApplyPreview = () => {
    onApplyPreview();
    setPreviewMode('off');
  };

  const handleCancelPreview = () => {
    onPreviewEnd();
    setPreviewMode('hover');
  };

  const currentDisplayColor = isPreviewActive && previewColor ? previewColor : originalColor;

  return (
    <div className="space-y-4">
      {/* Основной предпросмотр */}
      <div className="relative">
        <div 
          className="w-full h-32 rounded-xl border-2 border-gray-600 shadow-inner transition-all duration-300 cursor-pointer"
          style={{ backgroundColor: currentDisplayColor.hex }}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onClick={() => previewColor && onPreviewStart(previewColor)}
        >
          {/* Индикатор предпросмотра */}
          {isPreviewActive && (
            <div className="absolute inset-0 rounded-xl border-2 border-blue-400 animate-pulse">
              <div className="absolute top-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                Предпросмотр
              </div>
            </div>
          )}

          {/* Сравнение цветов */}
          {previewColor && previewColor.hex !== originalColor.hex && (
            <div className="absolute bottom-2 right-2 flex space-x-2">
              <div 
                className="w-8 h-8 rounded border-2 border-white shadow-lg"
                style={{ backgroundColor: originalColor.hex }}
                title={`Исходный: ${originalColor.hex}`}
              />
              <div 
                className="w-8 h-8 rounded border-2 border-white shadow-lg"
                style={{ backgroundColor: previewColor.hex }}
                title={`Новый: ${previewColor.hex}`}
              />
            </div>
          )}
        </div>

        {/* Информация о цвете */}
        <div className="mt-3 text-center">
          <div className="text-lg font-mono text-white">
            {currentDisplayColor.hex}
          </div>
          <div className="text-sm text-gray-400">
            LRV: {currentDisplayColor.lrv}% • 
            RGB: {currentDisplayColor.rgb.r}, {currentDisplayColor.rgb.g}, {currentDisplayColor.rgb.b}
          </div>
        </div>
      </div>

      {/* Элементы управления */}
      {showControls && (
        <div className="space-y-3">
          {/* Режим предпросмотра */}
          <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="text-sm font-medium text-gray-300">
                Режим предпросмотра:
              </div>
              <button
                onClick={handleTogglePreviewMode}
                className={`flex items-center space-x-2 px-3 py-1 rounded-lg transition-colors ${
                  previewMode === 'off' 
                    ? 'bg-gray-600 text-gray-300'
                    : previewMode === 'hover'
                    ? 'bg-blue-600 text-white'
                    : 'bg-green-600 text-white'
                }`}
              >
                {previewMode === 'off' ? <EyeOff size={16} /> : <Eye size={16} />}
                <span className="text-sm">
                  {previewMode === 'off' ? 'Выключен' : 
                   previewMode === 'hover' ? 'При наведении' : 'Заблокирован'}
                </span>
              </button>
            </div>

            {/* Индикатор состояния */}
            <div className={`w-3 h-3 rounded-full ${
              isPreviewActive ? 'bg-green-400 animate-pulse' : 'bg-gray-600'
            }`} />
          </div>

          {/* Кнопки действий при активном предпросмотре */}
          {isPreviewActive && previewColor && (
            <div className="flex space-x-3 p-3 bg-blue-900/20 border border-blue-700 rounded-lg">
              <button
                onClick={handleApplyPreview}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                <Check size={16} />
                <span>Применить</span>
              </button>
              <button
                onClick={handleCancelPreview}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                <X size={16} />
                <span>Отменить</span>
              </button>
              <button
                onClick={() => onPreviewStart(originalColor)}
                className="px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                title="Вернуть исходный цвет"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          )}

          {/* Сравнение характеристик */}
          {previewColor && previewColor.hex !== originalColor.hex && (
            <div className="grid grid-cols-2 gap-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700">
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">Исходный цвет</h4>
                <div className="space-y-1 text-xs text-gray-400">
                  <div>HEX: {originalColor.hex}</div>
                  <div>LRV: {originalColor.lrv}%</div>
                  <div>HSL: {originalColor.hsl.h}°, {originalColor.hsl.s}%, {originalColor.hsl.l}%</div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">Новый цвет</h4>
                <div className="space-y-1 text-xs text-gray-400">
                  <div>HEX: {previewColor.hex}</div>
                  <div>LRV: {previewColor.lrv}%</div>
                  <div>HSL: {previewColor.hsl.h}°, {previewColor.hsl.s}%, {previewColor.hsl.l}%</div>
                </div>
              </div>
            </div>
          )}

          {/* Влияние на освещение */}
          {previewColor && previewColor.lrv !== originalColor.lrv && (
            <div className="p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
              <h4 className="text-sm font-semibold text-yellow-300 mb-2">
                💡 Влияние на освещение
              </h4>
              <div className="text-xs text-yellow-200 space-y-1">
                {previewColor.lrv > originalColor.lrv ? (
                  <>
                    <div>• Новый цвет светлее на {previewColor.lrv - originalColor.lrv}% LRV</div>
                    <div>• Потребуется меньше искусственного освещения</div>
                    <div>• Экономия энергии на освещении</div>
                  </>
                ) : (
                  <>
                    <div>• Новый цвет темнее на {originalColor.lrv - previewColor.lrv}% LRV</div>
                    <div>• Потребуется больше искусственного освещения</div>
                    <div>• Увеличение энергопотребления</div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Подсказки */}
      <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-blue-300 mb-2">💡 Как использовать</h4>
        <div className="text-xs text-blue-200 space-y-1">
          <div>• Наведите курсор для быстрого предпросмотра</div>
          <div>• Заблокируйте предпросмотр для детального сравнения</div>
          <div>• Примените изменения или отмените их одним кликом</div>
          <div>• Сравнивайте характеристики освещения в реальном времени</div>
        </div>
      </div>
    </div>
  );
};