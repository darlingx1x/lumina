import React from 'react';
import { 
  Lightbulb, 
  Sun, 
  Moon, 
  Thermometer, 
  Settings,
  Menu,
  X,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useAppStore } from '../../store';

interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarOpen,
  onToggleSidebar,
  isFullscreen,
  onToggleFullscreen
}) => {
  const { ui, toggleDayMode, toggleHeatmapMode } = useAppStore();

  return (
    <header className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between relative z-50 animate-slide-in-top">
      {/* Левая часть - Логотип и навигация */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-800 transition-all duration-200 lg:hidden button-press hover-lift"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 gradient-bg-primary rounded-lg flex items-center justify-center hover-glow">
            <Lightbulb size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Lumina</h1>
            <p className="text-xs text-gray-400 hidden sm:block">Smart Planner</p>
          </div>
        </div>
      </div>

      {/* Центральная часть - Быстрые переключатели */}
      <div className="flex items-center space-x-2">
        <button
          onClick={toggleDayMode}
          className={`p-2 rounded-lg transition-all duration-200 button-press hover-lift ${
            ui.isDayMode
              ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 neon-blue'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
          title={ui.isDayMode ? 'Переключить на ночной режим' : 'Переключить на дневной режим'}
        >
          {ui.isDayMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        
        <button
          onClick={toggleHeatmapMode}
          className={`p-2 rounded-lg transition-all duration-200 button-press hover-lift ${
            ui.isHeatmapMode
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 neon-purple'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
          title={ui.isHeatmapMode ? 'Отключить тепловую карту' : 'Включить тепловую карту'}
        >
          <Thermometer size={18} />
        </button>

        {/* Индикатор расчета */}
        {ui.isCalculating && (
          <div className="flex items-center space-x-2 px-3 py-2 glass-effect-dark text-blue-400 rounded-lg animate-pulse-slow">
            <div className="animate-spin w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full" />
            <span className="text-sm hidden sm:inline">Расчет...</span>
          </div>
        )}
      </div>

      {/* Правая часть - Действия */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onToggleFullscreen}
          className="p-2 rounded-lg hover:bg-gray-800 transition-all duration-200 button-press hover-lift tooltip"
          data-tooltip={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
        >
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
        
        <button className="p-2 rounded-lg hover:bg-gray-800 transition-all duration-200 button-press hover-lift tooltip" data-tooltip="Настройки">
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
};