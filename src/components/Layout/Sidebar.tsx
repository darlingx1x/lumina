import React, { useState } from 'react';
import { 
  Home, 
  Lightbulb, 
  Settings, 
  Plus,
  ChevronRight,
  ChevronDown,
  Zap,
  Eye
} from 'lucide-react';
import { useAppStore, useRoomArea, useRequiredLumens } from '../../store';
import { ProgressIndicator } from './ProgressIndicator';
import { QuickSettings } from './QuickSettings';
import { WallColorPanel } from '../WallColorPanel';
import { RoomType, FurnitureType, LightType } from '../../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const {
    room,
    updateRoomDimensions,
    setRoomType,
    setWallColor,
    addFurniture,
    addLight,
    generateRecommendations
  } = useAppStore();

  const roomArea = useRoomArea();
  const requiredLumens = useRequiredLumens();

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['room', 'wallColor']));
  const [newFurnitureType, setNewFurnitureType] = useState<FurnitureType>(FurnitureType.DESK);
  const [newLightType, setNewLightType] = useState<LightType>(LightType.CEILING);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const handleDimensionChange = (dimension: 'length' | 'width' | 'height', value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) return;

    updateRoomDimensions({
      ...room.dimensions,
      [dimension]: numValue
    });
  };

  const handleAddFurniture = () => {
    const centerX = room.dimensions.length / 2;
    const centerZ = room.dimensions.width / 2;
    
    let dimensions;
    switch (newFurnitureType) {
      case FurnitureType.DESK:
        dimensions = { width: 1.2, height: 0.75, depth: 0.6 };
        break;
      case FurnitureType.SOFA:
        dimensions = { width: 2.0, height: 0.8, depth: 0.9 };
        break;
      case FurnitureType.BOOKSHELF:
        dimensions = { width: 0.8, height: 2.0, depth: 0.3 };
        break;
      default:
        dimensions = { width: 1.0, height: 0.8, depth: 0.6 };
    }

    addFurniture({
      type: newFurnitureType,
      position: { x: centerX, y: 0, z: centerZ },
      rotation: { x: 0, y: 0, z: 0 },
      dimensions,
      color: '#8B4513'
    });
  };

  const handleAddLight = () => {
    const centerX = room.dimensions.length / 2;
    const centerZ = room.dimensions.width / 2;
    
    let position;
    let intensity = 1000;
    let power = 15;
    
    switch (newLightType) {
      case LightType.CEILING:
        position = { x: centerX, y: room.dimensions.height - 0.1, z: centerZ };
        intensity = 1500;
        power = 20;
        break;
      case LightType.FLOOR:
        position = { x: centerX, y: 1.8, z: centerZ };
        intensity = 800;
        power = 12;
        break;
      case LightType.WALL:
        position = { x: 0.1, y: room.dimensions.height / 2, z: centerZ };
        intensity = 600;
        power = 10;
        break;
      default:
        position = { x: centerX, y: room.dimensions.height - 0.5, z: centerZ };
    }

    addLight({
      type: newLightType,
      position,
      intensity,
      temperature: 4000,
      color: '#ffffff',
      isActive: true,
      power,
      efficiency: 100
    });
  };

  const handleQuickDemo = () => {
    // Очищаем существующую мебель и свет
    const { clearFurniture, clearLights } = useAppStore.getState();
    clearFurniture();
    clearLights();
    
    // Создаем офисную сцену
    setTimeout(() => {
      // Добавляем рабочий стол
      addFurniture({
        type: FurnitureType.DESK,
        position: { x: 1.5, y: 0, z: 1.2 },
        rotation: { x: 0, y: 0, z: 0 },
        dimensions: { width: 1.2, height: 0.75, depth: 0.6 },
        color: '#8B4513'
      });
      
      // Добавляем диван для зоны отдыха
      addFurniture({
        type: FurnitureType.SOFA,
        position: { x: 3.5, y: 0, z: 2.8 },
        rotation: { x: 0, y: 90, z: 0 },
        dimensions: { width: 2.0, height: 0.8, depth: 0.9 },
        color: '#4A5568'
      });
      
      // Добавляем книжную полку
      addFurniture({
        type: FurnitureType.BOOKSHELF,
        position: { x: 0.4, y: 0, z: 3.2 },
        rotation: { x: 0, y: 0, z: 0 },
        dimensions: { width: 0.8, height: 2.0, depth: 0.3 },
        color: '#744210'
      });
      
      // Устанавливаем тип помещения как офис
      setRoomType(RoomType.OFFICE);
      
      console.log('🎬 Демо сцена создана! Рекомендации должны появиться автоматически.');
    }, 100);
  };

  const SectionHeader: React.FC<{ 
    id: string; 
    title: string; 
    icon: React.ComponentType<any>; 
    badge?: string 
  }> = ({ id, title, icon: Icon, badge }) => (
    <button
      onClick={() => toggleSection(id)}
      className="w-full flex items-center justify-between p-3 hover:bg-gray-700/50 transition-all duration-200 rounded-lg button-press hover-lift"
    >
      <div className="flex items-center space-x-3">
        <Icon size={18} className="text-blue-400" />
        <span className="font-medium">{title}</span>
        {badge && (
          <span className="px-2 py-1 glass-effect text-blue-400 text-xs rounded-full animate-pulse-slow">
            {badge}
          </span>
        )}
      </div>
      {expandedSections.has(id) ? 
        <ChevronDown size={16} className="text-gray-400 transition-transform duration-200" /> : 
        <ChevronRight size={16} className="text-gray-400 transition-transform duration-200" />
      }
    </button>
  );

  return (
    <>
      {/* Мобильный оверлей */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Сайдбар */}
      <aside className={`
        fixed lg:relative top-0 left-0 h-full w-80 glass-effect-dark border-r border-gray-700 
        transform transition-all duration-300 ease-in-out z-50 custom-scrollbar
        ${isOpen ? 'translate-x-0 animate-slide-in-left' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        {/* Заголовок сайдбара */}
        <div className="p-4 border-b border-gray-700 animate-fade-in">
          <h2 className="text-lg font-semibold text-white">Настройки проекта</h2>
          <p className="text-sm text-gray-400">Настройте помещение и освещение</p>
        </div>

        {/* Содержимое с прокруткой */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          
          {/* Индикатор прогресса */}
          <ProgressIndicator />
          
          {/* Секция помещения */}
          <div className="space-y-2">
            <SectionHeader 
              id="room" 
              title="Помещение" 
              icon={Home}
              badge={`${roomArea.toFixed(0)}м²`}
            />
            
            {expandedSections.has('room') && (
              <div className="pl-6 space-y-4">
                {/* Размеры */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-gray-300">Размеры</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Длина</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        step="0.1"
                        value={room.dimensions.length}
                        onChange={(e) => handleDimensionChange('length', e.target.value)}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Ширина</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        step="0.1"
                        value={room.dimensions.width}
                        onChange={(e) => handleDimensionChange('width', e.target.value)}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Высота</label>
                      <input
                        type="number"
                        min="2"
                        max="10"
                        step="0.1"
                        value={room.dimensions.height}
                        onChange={(e) => handleDimensionChange('height', e.target.value)}
                        className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Тип помещения */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Тип помещения</label>
                  <select
                    value={room.roomType}
                    onChange={(e) => setRoomType(e.target.value as RoomType)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={RoomType.LIVING}>🛋️ Гостиная</option>
                    <option value={RoomType.OFFICE}>💼 Офис</option>
                    <option value={RoomType.BEDROOM}>🛏️ Спальня</option>
                    <option value={RoomType.KITCHEN}>🍳 Кухня</option>
                    <option value={RoomType.BATHROOM}>🚿 Ванная</option>
                  </select>
                </div>

                {/* Расширенный выбор цвета стен */}
                <div className="text-xs text-gray-400 mb-2">
                  Требуется освещения: {requiredLumens.toLocaleString()} лм
                </div>
              </div>
            )}
          </div>

          {/* Секция цвета стен */}
          <WallColorPanel 
            isExpanded={expandedSections.has('wallColor')}
            onToggle={() => toggleSection('wallColor')}
          />

          {/* Секция мебели */}
          <div className="space-y-2">
            <SectionHeader 
              id="furniture" 
              title="Мебель" 
              icon={Settings}
            />
            
            {expandedSections.has('furniture') && (
              <div className="pl-6 space-y-3">
                <div className="flex space-x-2">
                  <select
                    value={newFurnitureType}
                    onChange={(e) => setNewFurnitureType(e.target.value as FurnitureType)}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={FurnitureType.DESK}>🪑 Стол</option>
                    <option value={FurnitureType.SOFA}>🛋️ Диван</option>
                    <option value={FurnitureType.BOOKSHELF}>📚 Полка</option>
                  </select>
                  <button
                    onClick={handleAddFurniture}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Секция освещения */}
          <div className="space-y-2">
            <SectionHeader 
              id="lighting" 
              title="Освещение" 
              icon={Lightbulb}
            />
            
            {expandedSections.has('lighting') && (
              <div className="pl-6 space-y-3">
                <div className="flex space-x-2">
                  <select
                    value={newLightType}
                    onChange={(e) => setNewLightType(e.target.value as LightType)}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={LightType.CEILING}>💡 Потолочный</option>
                    <option value={LightType.FLOOR}>🏠 Напольный</option>
                    <option value={LightType.WALL}>🔆 Настенный</option>
                    <option value={LightType.PENDANT}>💡 Подвесной</option>
                  </select>
                  <button
                    onClick={handleAddLight}
                    className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Секция ИИ рекомендаций */}
          <div className="space-y-2">
            <SectionHeader 
              id="ai" 
              title="ИИ Рекомендации" 
              icon={Zap}
            />
            
            {expandedSections.has('ai') && (
              <div className="pl-6 space-y-3">
                <button
                  onClick={generateRecommendations}
                  className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <Zap size={16} />
                  <span>Анализировать помещение</span>
                </button>
                
                <button
                  onClick={handleQuickDemo}
                  className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Eye size={16} />
                  <span>Быстрое демо</span>
                </button>
                
                <div className="p-3 bg-gray-700/50 rounded-lg">
                  <p className="text-xs text-gray-300">
                    🧠 ИИ проанализирует ваше помещение и предложит оптимальное размещение освещения
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Быстрые настройки */}
          <QuickSettings />
        </div>
      </aside>
    </>
  );
};