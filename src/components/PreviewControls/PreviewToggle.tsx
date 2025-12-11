/**
 * Компонент переключателя предпросмотра
 */

import React from 'react';
import { Eye, EyeOff, Settings } from 'lucide-react';
import { PreviewSettings } from '../../types/color';

interface PreviewToggleProps {
  settings: PreviewSettings;
  onSettingsChange: (settings: Partial<PreviewSettings>) => void;
  isPreviewActive?: boolean;
}

export const PreviewToggle: React.FC<PreviewToggleProps> = ({
  settings,
  onSettingsChange,
  isPreviewActive = false
}) => {
  const handleToggleEnabled = () => {
    onSettingsChange({ enabled: !settings.enabled });
  };

  const handleToggleRealTime = () => {
    onSettingsChange({ showInRealTime: !settings.showInRealTime });
  };

  const handleToggleHoverPreview = () => {
    onSettingsChange({ hoverPreview: !settings.hoverPreview });
  };

  const handleToggleConfirmBeforeApply = () => {
    onSettingsChange({ confirmBeforeApply: !settings.confirmBeforeApply });
  };

  return (
    <div className="space-y-4">
      {/* Основной переключатель */}
      <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-3">
          {settings.enabled ? (
            <Eye className={`w-6 h-6 ${isPreviewActive ? 'text-green-400' : 'text-blue-400'}`} />
          ) : (
            <EyeOff className="w-6 h-6 text-gray-400" />
          )}
          <div>
            <h3 className="text-lg font-semibold text-white">
              Предварительный просмотр
            </h3>
            <p className="text-sm text-gray-400">
              {settings.enabled 
                ? isPreviewActive 
                  ? 'Активен - показывает изменения в реальном времени'
                  : 'Включен - готов к использованию'
                : 'Отключен - изменения применяются сразу'
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={handleToggleEnabled}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            settings.enabled ? 'bg-blue-600' : 'bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              settings.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Дополнительные настройки */}
      {settings.enabled && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Settings className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-300">Настройки предпросмотра</span>
          </div>

          {/* Показ в реальном времени */}
          <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
            <div>
              <div className="text-sm font-medium text-white">
                Обновление в реальном времени
              </div>
              <div className="text-xs text-gray-400">
                Показывать изменения сразу при вводе
              </div>
            </div>
            <button
              onClick={handleToggleRealTime}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                settings.showInRealTime ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  settings.showInRealTime ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Предпросмотр при наведении */}
          <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
            <div>
              <div className="text-sm font-medium text-white">
                Предпросмотр при наведении
              </div>
              <div className="text-xs text-gray-400">
                Показывать изменения при наведении курсора
              </div>
            </div>
            <button
              onClick={handleToggleHoverPreview}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                settings.hoverPreview ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  settings.hoverPreview ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Подтверждение перед применением */}
          <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
            <div>
              <div className="text-sm font-medium text-white">
                Подтверждение применения
              </div>
              <div className="text-xs text-gray-400">
                Запрашивать подтверждение перед применением изменений
              </div>
            </div>
            <button
              onClick={handleToggleConfirmBeforeApply}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                settings.confirmBeforeApply ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  settings.confirmBeforeApply ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Статус предпросмотра */}
      {settings.enabled && (
        <div className={`p-3 rounded-lg border ${
          isPreviewActive 
            ? 'bg-green-900/20 border-green-700' 
            : 'bg-blue-900/20 border-blue-700'
        }`}>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isPreviewActive ? 'bg-green-400 animate-pulse' : 'bg-blue-400'
            }`} />
            <span className={`text-sm font-medium ${
              isPreviewActive ? 'text-green-300' : 'text-blue-300'
            }`}>
              {isPreviewActive 
                ? 'Предпросмотр активен' 
                : 'Предпросмотр готов к использованию'
              }
            </span>
          </div>
          {isPreviewActive && (
            <div className="mt-2 text-xs text-green-200">
              Изменения отображаются в 3D сцене. Примените или отмените их.
            </div>
          )}
        </div>
      )}

      {/* Подсказки по использованию */}
      <div className="bg-gray-800/30 rounded-lg p-3 border border-gray-700">
        <h4 className="text-sm font-semibold text-gray-300 mb-2">
          💡 Режимы предпросмотра
        </h4>
        <div className="text-xs text-gray-400 space-y-1">
          <div>
            <span className="font-medium text-gray-300">Реальное время:</span> 
            {' '}Изменения видны сразу при вводе
          </div>
          <div>
            <span className="font-medium text-gray-300">При наведении:</span> 
            {' '}Изменения видны при наведении курсора
          </div>
          <div>
            <span className="font-medium text-gray-300">С подтверждением:</span> 
            {' '}Требует явного подтверждения для применения
          </div>
        </div>
      </div>

      {/* Горячие клавиши */}
      <div className="bg-gray-800/30 rounded-lg p-3 border border-gray-700">
        <h4 className="text-sm font-semibold text-gray-300 mb-2">
          ⌨️ Горячие клавиши
        </h4>
        <div className="text-xs text-gray-400 space-y-1">
          <div className="flex justify-between">
            <span>Переключить предпросмотр:</span>
            <kbd className="px-2 py-1 bg-gray-700 rounded text-gray-300">Ctrl + P</kbd>
          </div>
          <div className="flex justify-between">
            <span>Применить изменения:</span>
            <kbd className="px-2 py-1 bg-gray-700 rounded text-gray-300">Enter</kbd>
          </div>
          <div className="flex justify-between">
            <span>Отменить изменения:</span>
            <kbd className="px-2 py-1 bg-gray-700 rounded text-gray-300">Esc</kbd>
          </div>
        </div>
      </div>
    </div>
  );
};