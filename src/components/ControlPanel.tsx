import { useState } from 'react';
import { 
  Home, 
  Lightbulb, 
  Palette, 
  Plus, 
  Settings, 
  Sun, 
  Moon, 
  Thermometer,

  Eye,
  EyeOff
} from 'lucide-react';
import { useAppStore, useRoomArea, useRequiredLumens } from '../store';
import { RoomType, FurnitureType, LightType } from '../types';


export function ControlPanel() {
  const {
    room,
    ui,
    updateRoomDimensions,
    setRoomType,
    setWallColor,
    addFurniture,
    addLight,
    toggleDayMode,
    toggleHeatmapMode,
    setActivePanel
  } = useAppStore();

  const roomArea = useRoomArea();
  const requiredLumens = useRequiredLumens();

  const [newFurnitureType, setNewFurnitureType] = useState<FurnitureType>(FurnitureType.DESK);
  const [newLightType, setNewLightType] = useState<LightType>(LightType.CEILING);

  // Обработчики изменения размеров помещения
  const handleDimensionChange = (dimension: 'length' | 'width' | 'height', value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) return;

    updateRoomDimensions({
      ...room.dimensions,
      [dimension]: numValue
    });
  };

  // Обработчик изменения цвета стен
  const handleWallColorChange = (color: string) => {
    setWallColor(color);
  };

  // Добавление мебели
  const handleAddFurniture = () => {
    const centerX = room.dimensions.length / 2;
    const centerZ = room.dimensions.width / 2;
    
    // Определяем размеры мебели по типу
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

  // Добавление источника света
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

  return (
    <div className="h-full flex flex-col">
      {/* Навигация по панелям */}
      <div className="flex border-b border-gray-700">
        {[
          { id: 'room', label: 'Помещение', icon: Home },
          { id: 'furniture', label: 'Мебель', icon: Settings },
          { id: 'lighting', label: 'Освещение', icon: Lightbulb }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActivePanel(id as any)}
            className={`flex-1 p-3 flex items-center justify-center space-x-2 text-sm transition-colors ${
              ui.activePanel === id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Содержимое панели */}
      <div className="flex-1 p-4 overflow-y-auto space-y-6">
        
        {/* Панель помещения */}
        {ui.activePanel === 'room' && (
          <>
            {/* Размеры помещения */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Home className="mr-2" size={20} />
                Размеры помещения
              </h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Длина (м)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    step="0.1"
                    value={room.dimensions.length}
                    onChange={(e) => handleDimensionChange('length', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Ширина (м)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    step="0.1"
                    value={room.dimensions.width}
                    onChange={(e) => handleDimensionChange('width', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Высота (м)</label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    step="0.1"
                    value={room.dimensions.height}
                    onChange={(e) => handleDimensionChange('height', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="mt-3 p-3 bg-gray-700 rounded-md text-sm">
                <div className="flex justify-between">
                  <span>Площадь:</span>
                  <span className="font-medium">{roomArea.toFixed(1)} м²</span>
                </div>
              </div>
            </div>

            {/* Тип помещения */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Тип помещения</h3>
              <select
                value={room.roomType}
                onChange={(e) => setRoomType(e.target.value as RoomType)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={RoomType.LIVING}>Гостиная</option>
                <option value={RoomType.OFFICE}>Офис</option>
                <option value={RoomType.BEDROOM}>Спальня</option>
                <option value={RoomType.KITCHEN}>Кухня</option>
                <option value={RoomType.BATHROOM}>Ванная</option>
              </select>
              
              <div className="mt-3 p-3 bg-gray-700 rounded-md text-sm">
                <div className="flex justify-between">
                  <span>Требуется люменов:</span>
                  <span className="font-medium">{requiredLumens.toLocaleString()} лм</span>
                </div>
              </div>
            </div>

            {/* Цвет стен */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Palette className="mr-2" size={20} />
                Цвет стен
              </h3>
              
              <div className="space-y-3">
                <input
                  type="color"
                  value={room.wallColor}
                  onChange={(e) => handleWallColorChange(e.target.value)}
                  className="w-full h-12 bg-gray-700 border border-gray-600 rounded-md cursor-pointer"
                />
                
                <div className="grid grid-cols-4 gap-2">
                  {['#ffffff', '#f5f5f5', '#e0e0e0', '#d0d0d0', '#b0b0b0', '#808080', '#606060', '#404040'].map(color => (
                    <button
                      key={color}
                      onClick={() => handleWallColorChange(color)}
                      className={`w-full h-8 rounded border-2 ${
                        room.wallColor === color ? 'border-blue-400' : 'border-gray-600'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                
                <div className="p-3 bg-gray-700 rounded-md text-sm">
                  <div className="flex justify-between">
                    <span>LRV (отражение):</span>
                    <span className="font-medium">{room.wallLRV}%</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Панель мебели */}
        {ui.activePanel === 'furniture' && (
          <>
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Settings className="mr-2" size={20} />
                Добавить мебель
              </h3>
              
              <div className="space-y-3">
                <select
                  value={newFurnitureType}
                  onChange={(e) => setNewFurnitureType(e.target.value as FurnitureType)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={FurnitureType.DESK}>Стол</option>
                  <option value={FurnitureType.SOFA}>Диван</option>
                  <option value={FurnitureType.BOOKSHELF}>Книжная полка</option>
                </select>
                
                <button
                  onClick={handleAddFurniture}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors flex items-center justify-center"
                >
                  <Plus className="mr-2" size={16} />
                  Добавить мебель
                </button>
              </div>
            </div>
          </>
        )}

        {/* Панель освещения */}
        {ui.activePanel === 'lighting' && (
          <>
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Lightbulb className="mr-2" size={20} />
                Добавить освещение
              </h3>
              
              <div className="space-y-3">
                <select
                  value={newLightType}
                  onChange={(e) => setNewLightType(e.target.value as LightType)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={LightType.CEILING}>Потолочный свет</option>
                  <option value={LightType.FLOOR}>Напольная лампа</option>
                  <option value={LightType.WALL}>Настенный свет</option>
                  <option value={LightType.PENDANT}>Подвесной свет</option>
                </select>
                
                <button
                  onClick={handleAddLight}
                  className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md transition-colors flex items-center justify-center"
                >
                  <Plus className="mr-2" size={16} />
                  Добавить свет
                </button>
              </div>
            </div>

            {/* Интеллектуальные рекомендации */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <Settings className="mr-2" size={20} />
                Умные рекомендации
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => useAppStore.getState().generateRecommendations()}
                  className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors flex items-center justify-center"
                >
                  <Lightbulb className="mr-2" size={16} />
                  Получить рекомендации
                </button>
                
                <button
                  onClick={() => {
                    // Демо: добавляем стол и генерируем рекомендации
                    const { addFurniture, generateRecommendations } = useAppStore.getState();
                    addFurniture({
                      type: FurnitureType.DESK,
                      position: { x: 2, y: 0, z: 1.5 },
                      rotation: { x: 0, y: 0, z: 0 },
                      dimensions: { width: 1.2, height: 0.75, depth: 0.6 },
                      color: '#8B4513'
                    });
                    setTimeout(() => generateRecommendations(), 100);
                  }}
                  className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors flex items-center justify-center"
                >
                  <Settings className="mr-2" size={16} />
                  Демо: Офис с столом
                </button>
                
                <div className="p-3 bg-gray-700 rounded-md text-sm">
                  <p className="text-gray-300">
                    🧠 ИИ проанализирует ваше помещение и предложит оптимальное размещение освещения с учетом мебели, размеров и типа комнаты.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Режимы отображения */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Eye className="mr-2" size={20} />
            Режимы отображения
          </h3>
          
          <div className="space-y-3">
            <button
              onClick={toggleDayMode}
              className={`w-full px-4 py-3 rounded-md transition-colors flex items-center justify-between ${
                ui.isDayMode
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              }`}
            >
              <div className="flex items-center">
                {ui.isDayMode ? <Sun className="mr-2" size={16} /> : <Moon className="mr-2" size={16} />}
                <span>{ui.isDayMode ? 'Дневной режим' : 'Ночной режим'}</span>
              </div>
            </button>
            
            <button
              onClick={toggleHeatmapMode}
              className={`w-full px-4 py-3 rounded-md transition-colors flex items-center justify-between ${
                ui.isHeatmapMode
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              }`}
            >
              <div className="flex items-center">
                <Thermometer className="mr-2" size={16} />
                <span>Тепловая карта</span>
              </div>
              {ui.isHeatmapMode ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}