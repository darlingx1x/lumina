import React from 'react';
import { 
  Sun, 
  Moon, 
  Thermometer, 
  Eye, 
  EyeOff,
  Volume2,
  VolumeX,
  Palette,
  Monitor
} from 'lucide-react';
import { useAppStore } from '../../store';

export const QuickSettings: React.FC = () => {
  const { ui, toggleDayMode, toggleHeatmapMode } = useAppStore();

  const settings = [
    {
      id: 'dayMode',
      label: ui.isDayMode ? 'Дневной режим' : 'Ночной режим',
      icon: ui.isDayMode ? Sun : Moon,
      active: ui.isDayMode,
      action: toggleDayMode,
      color: ui.isDayMode ? 'text-yellow-400' : 'text-blue-400'
    },
    {
      id: 'heatmap',
      label: ui.isHeatmapMode ? 'Тепловая карта' : 'Стандартный вид',
      icon: Thermometer,
      active: ui.isHeatmapMode,
      action: toggleHeatmapMode,
      color: ui.isHeatmapMode ? 'text-red-400' : 'text-gray-400'
    }
  ];

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-300 mb-3">Быстрые настройки</h4>
      
      <div className="grid grid-cols-2 gap-2">
        {settings.map((setting) => (
          <button
            key={setting.id}
            onClick={setting.action}
            className={`
              p-3 rounded-lg border transition-all duration-200 button-press hover-lift
              ${setting.active 
                ? 'bg-gray-700/50 border-gray-600' 
                : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50'
              }
            `}
          >
            <div className="flex flex-col items-center space-y-2">
              <setting.icon size={20} className={setting.color} />
              <span className="text-xs text-gray-300 text-center leading-tight">
                {setting.label}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Дополнительные настройки */}
      <div className="pt-3 border-t border-gray-700">
        <div className="grid grid-cols-3 gap-2">
          <button className="p-2 rounded-lg bg-gray-800/50 border border-gray-700 hover:bg-gray-700/50 transition-all duration-200 button-press tooltip" data-tooltip="Цветовая схема">
            <Palette size={16} className="text-gray-400 mx-auto" />
          </button>
          
          <button className="p-2 rounded-lg bg-gray-800/50 border border-gray-700 hover:bg-gray-700/50 transition-all duration-200 button-press tooltip" data-tooltip="Полноэкранный режим">
            <Monitor size={16} className="text-gray-400 mx-auto" />
          </button>
          
          <button className="p-2 rounded-lg bg-gray-800/50 border border-gray-700 hover:bg-gray-700/50 transition-all duration-200 button-press tooltip" data-tooltip="Звуковые уведомления">
            <Volume2 size={16} className="text-gray-400 mx-auto" />
          </button>
        </div>
      </div>
    </div>
  );
};