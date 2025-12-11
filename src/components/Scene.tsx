
import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Box } from '@react-three/drei';
import { useRoom, useFurniture, useLights, useUI } from '../store';
import { RoomConfig, FurnitureItem, LightSource, WindowConfig } from '../types';
import { generateLightingRecommendations } from '../engine/recommendations';
import { SelectionManager } from './interaction/SelectionManager';
import { InteractiveObject } from './interaction/VisualFeedback';
import { TransformControls, TransformInfo } from './interaction/TransformControls';
import { KeyboardManager, KeyboardHints } from './interaction/KeyboardManager';

// Тип для рекомендации размещения света
interface LightPlacementRecommendation {
  position: { x: number; y: number; z: number };
  lightType: string;
  intensity: number;
  power: number;
  temperature: number;
  score: number;
  reasoning: string[];
  priority: 'low' | 'medium' | 'high';
  estimatedCost: number;
  coverage: {
    workAreas: number;
    uniformity: number;
    efficiency: number;
  };
}

export function Scene() {
  const room = useRoom();
  const furniture = useFurniture();
  const lights = useLights();
  const ui = useUI();

  // Оптимизированная позиция камеры
  const cameraPosition = useMemo(() => {
    const { length, width, height } = room.dimensions;
    const distance = Math.max(length, width, height) * 1.2;
    return [distance, distance * 0.8, distance] as [number, number, number];
  }, [room.dimensions]);

  return (
    <div className="w-full h-full bg-gray-900 relative">
      {/* Информация о трансформации */}
      <TransformInfo />
      
      {/* Подсказки по клавиатурным сочетаниям */}
      <KeyboardHints />
      
      <Canvas
        camera={{ 
          position: cameraPosition,
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        shadows
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
      >
        {/* Базовое освещение сцены */}
        <ambientLight intensity={ui.isDayMode ? 0.3 : 0.05} color="#ffffff" />
        
        {/* Основной направленный свет */}
        <directionalLight
          position={[10, 15, 5]}
          intensity={ui.isDayMode ? 0.8 : 0.2}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
        />

        {/* Интерактивное управление камерой */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={Math.max(room.dimensions.length, room.dimensions.width) * 3}
          maxPolarAngle={Math.PI / 2.1} // Ограничиваем поворот, чтобы не заходить под пол
          target={[room.dimensions.length / 2, 0, room.dimensions.width / 2]}
          dampingFactor={0.05}
          enableDamping={true}
        />

        {/* Сетка пола для ориентации */}
        <Grid
          position={[room.dimensions.length / 2, 0, room.dimensions.width / 2]}
          args={[room.dimensions.length, room.dimensions.width]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#333333"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#555555"
          fadeDistance={30}
          fadeStrength={1}
        />

        {/* Помещение */}
        <RoomMesh room={room} isDayMode={ui.isDayMode} />

        {/* Система управления клавиатурой */}
        <KeyboardManager
          onDelete={(objectId) => {
            console.log('🗑️ Удаление объекта через клавиатуру:', objectId);
            // TODO: Реализовать удаление мебели
          }}
          onDuplicate={(objectId) => {
            console.log('📋 Дублирование объекта через клавиатуру:', objectId);
            // TODO: Реализовать дублирование мебели
          }}
        >
          {/* Система выделения объектов */}
          <SelectionManager
            onObjectClick={(objectId, event) => {
              console.log('🎯 Объект кликнут:', objectId, event);
            }}
            onObjectHover={(objectId, event) => {
              console.log('👆 Объект под курсором:', objectId);
            }}
          >
            {/* Система трансформации */}
            <TransformControls>
              {/* Мебель */}
              {furniture.map((item) => (
                <FurnitureMesh key={item.id} furniture={item} />
              ))}
            </TransformControls>
          </SelectionManager>
        </KeyboardManager>

        {/* Источники света */}
        {lights.map((light) => (
          <LightMesh key={light.id} light={light} isDayMode={ui.isDayMode} />
        ))}

        {/* Окна (естественное освещение) */}
        {room.windows?.map((window, index) => (
          <WindowMesh key={`window-${index}`} window={window} room={room} isDayMode={ui.isDayMode} />
        ))}

        {/* Тепловая карта (если активна) */}
        {ui.isHeatmapMode && <HeatmapOverlay room={room} lights={lights} />}

        {/* Визуализация рекомендуемых позиций */}
        <RecommendationMarkers room={room} furniture={furniture} lights={lights} />
      </Canvas>
    </div>
  );
}

// Компонент помещения с правильными пропорциями
function RoomMesh({ room, isDayMode }: { room: RoomConfig; isDayMode: boolean }) {
  const { length, width, height } = room.dimensions;
  const wallThickness = 0.1;
  
  return (
    <group>
      {/* Пол */}
      <Box
        position={[length / 2, -wallThickness / 2, width / 2]}
        args={[length, wallThickness, width]}
        receiveShadow
      >
        <meshStandardMaterial 
          color="#1a1a1a" 
          roughness={0.8}
          metalness={0.1}
        />
      </Box>

      {/* Потолок */}
      <Box
        position={[length / 2, height + wallThickness / 2, width / 2]}
        args={[length, wallThickness, width]}
      >
        <meshStandardMaterial 
          color="#f5f5f5" 
          roughness={0.9}
          metalness={0.0}
        />
      </Box>

      {/* Стены с правильным LRV */}
      {/* Передняя стена (Z = 0) */}
      <Box
        position={[length / 2, height / 2, wallThickness / 2]}
        args={[length, height, wallThickness]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial 
          color={room.wallColor} 
          roughness={0.7}
          metalness={0.0}
        />
      </Box>

      {/* Задняя стена (Z = width) */}
      <Box
        position={[length / 2, height / 2, width - wallThickness / 2]}
        args={[length, height, wallThickness]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial 
          color={room.wallColor} 
          roughness={0.7}
          metalness={0.0}
        />
      </Box>

      {/* Левая стена (X = 0) */}
      <Box
        position={[wallThickness / 2, height / 2, width / 2]}
        args={[wallThickness, height, width]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial 
          color={room.wallColor} 
          roughness={0.7}
          metalness={0.0}
        />
      </Box>

      {/* Правая стена (X = length) */}
      <Box
        position={[length - wallThickness / 2, height / 2, width / 2]}
        args={[wallThickness, height, width]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial 
          color={room.wallColor} 
          roughness={0.7}
          metalness={0.0}
        />
      </Box>
    </group>
  );
}

// Компонент мебели с правильными размерами и материалами
function FurnitureMesh({ furniture }: { furniture: FurnitureItem }) {
  const getFurnitureColor = (type: string) => {
    switch (type) {
      case 'desk': return '#8B4513'; // Коричневый для стола
      case 'sofa': return '#4A5568'; // Серый для дивана
      case 'bookshelf': return '#744210'; // Темно-коричневый для книжной полки
      default: return '#8B4513';
    }
  };

  return (
    <Box
      position={[
        furniture.position.x, 
        furniture.position.y + furniture.dimensions.height / 2, 
        furniture.position.z
      ]}
      args={[furniture.dimensions.width, furniture.dimensions.height, furniture.dimensions.depth]}
      rotation={[
        furniture.rotation.x * Math.PI / 180, 
        furniture.rotation.y * Math.PI / 180, 
        furniture.rotation.z * Math.PI / 180
      ]}
      castShadow
      receiveShadow
      userData={{ 
        furnitureId: furniture.id, 
        type: 'furniture',
        interactive: true 
      }}
    >
      <meshStandardMaterial 
        color={getFurnitureColor(furniture.type)}
        roughness={0.6}
        metalness={0.1}
      />
    </Box>
  );
}

// Компонент источника света с физически корректными параметрами
function LightMesh({ light, isDayMode }: { light: LightSource; isDayMode: boolean }) {
  if (!light.isActive) return null;

  const getLightIntensity = () => {
    // Конвертируем люмены в интенсивность Three.js
    // Базовая формула: intensity = lumens / (4 * π * distance²)
    const baseIntensity = light.intensity / 1000; // Нормализация для Three.js
    return isDayMode ? baseIntensity * 0.3 : baseIntensity; // Уменьшаем в дневном режиме
  };

  const getLightColor = () => {
    // Конвертируем температуру в цвет
    if (light.temperature <= 3000) return '#FFA500'; // Теплый свет
    if (light.temperature <= 4000) return '#FFFFFF'; // Нейтральный белый
    return '#E6F3FF'; // Холодный свет
  };

  return (
    <group position={[light.position.x, light.position.y, light.position.z]}>
      {/* Визуальное представление источника света */}
      <Box args={[0.15, 0.15, 0.15]}>
        <meshStandardMaterial 
          color={getLightColor()} 
          emissive={getLightColor()}
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.1}
        />
      </Box>

      {/* Физический источник света */}
      {light.type === 'ceiling' && (
        <pointLight
          intensity={getLightIntensity()}
          color={getLightColor()}
          distance={15}
          decay={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )}

      {light.type === 'floor' && (
        <spotLight
          intensity={getLightIntensity()}
          color={getLightColor()}
          distance={10}
          angle={Math.PI / 4}
          penumbra={0.3}
          decay={2}
          castShadow
          target-position={[light.position.x, 0, light.position.z]}
        />
      )}

      {light.type === 'wall' && (
        <spotLight
          intensity={getLightIntensity()}
          color={getLightColor()}
          distance={8}
          angle={Math.PI / 3}
          penumbra={0.4}
          decay={2}
          castShadow
        />
      )}
    </group>
  );
}

// Компонент окна для естественного освещения
function WindowMesh({ window, room, isDayMode }: { 
  window: WindowConfig; 
  room: RoomConfig; 
  isDayMode: boolean 
}) {
  const getWindowPosition = () => {
    const { length, width, height } = room.dimensions;
    switch (window.wall) {
      case 'north': return [window.position.x, height / 2, 0.05];
      case 'south': return [window.position.x, height / 2, width - 0.05];
      case 'east': return [length - 0.05, height / 2, window.position.z];
      case 'west': return [0.05, height / 2, window.position.z];
      default: return [window.position.x, window.position.y, window.position.z];
    }
  };

  const [x, y, z] = getWindowPosition();

  return (
    <group position={[x, y, z]}>
      {/* Рама окна */}
      <Box args={[window.size.width + 0.1, window.size.height + 0.1, 0.15]}>
        <meshStandardMaterial color="#8B4513" />
      </Box>

      {/* Стекло */}
      <Box args={[window.size.width, window.size.height, 0.05]}>
        <meshPhysicalMaterial 
          color={isDayMode ? "#E6F3FF" : "#000000"}
          transparent 
          opacity={isDayMode ? 0.3 : 0.9}
          transmission={isDayMode ? 0.9 : 0.1}
          roughness={0.1}
          metalness={0.0}
        />
      </Box>

      {/* Естественный свет (только в дневном режиме) */}
      {isDayMode && (
        <directionalLight
          position={[0, 0, window.wall === 'north' || window.wall === 'west' ? -2 : 2]}
          intensity={0.8}
          color="#FFF8DC"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )}
    </group>
  );
}

// Компонент для отображения рекомендуемых позиций освещения
function RecommendationMarkers({ room, furniture, lights }: { 
  room: RoomConfig; 
  furniture: FurnitureItem[]; 
  lights: LightSource[] 
}) {
  const recommendedPositions = useMemo((): LightPlacementRecommendation[] => {
    // Генерируем рекомендации только если есть мебель или помещение больше 10 м²
    const roomArea = room.dimensions.length * room.dimensions.width;
    console.log(`🏠 Анализ помещения: ${room.dimensions.length}x${room.dimensions.width}м (${roomArea.toFixed(1)}м²), мебель: ${furniture.length}, свет: ${lights.length}`);
    
    if (furniture.length === 0 && roomArea < 10) {
      console.log('⏸️ Рекомендации не генерируются: нет мебели и помещение маленькое');
      return [];
    }

    try {
      const recommendations: LightPlacementRecommendation[] = generateLightingRecommendations(room, furniture, lights);
      console.log('🎯 Сгенерированы рекомендации:', recommendations.length);
      recommendations.forEach((rec, i) => {
        console.log(`${i + 1}. Позиция: (${rec.position.x.toFixed(1)}, ${rec.position.z.toFixed(1)}) - ${rec.priority} приоритет, оценка: ${rec.score}`);
      });
      return recommendations.slice(0, 5); // Показываем топ-5 рекомендаций
    } catch (error) {
      console.warn('Ошибка генерации рекомендаций:', error);
      return [];
    }
  }, [room, furniture, lights]);

  return (
    <group>
      {recommendedPositions.map((rec: LightPlacementRecommendation, index: number) => {
        const priorityColor = rec.priority === 'high' ? '#00ff00' : 
                             rec.priority === 'medium' ? '#ffff00' : '#ff8800';
        const emissiveColor = rec.priority === 'high' ? '#004400' : 
                             rec.priority === 'medium' ? '#444400' : '#442200';
        
        return (
          <group key={index} position={[rec.position.x, rec.position.y, rec.position.z]}>
            {/* Основной маркер */}
            <Box args={[0.25, 0.25, 0.25]}>
              <meshStandardMaterial 
                color={priorityColor}
                emissive={emissiveColor}
                emissiveIntensity={0.4}
                transparent
                opacity={0.9}
              />
            </Box>
            
            {/* Внешний пульсирующий ореол */}
            <Box args={[0.5, 0.5, 0.5]}>
              <meshBasicMaterial 
                color={priorityColor}
                transparent
                opacity={0.15}
              />
            </Box>

            {/* Вертикальная линия до пола для лучшей видимости */}
            <Box 
              args={[0.02, rec.position.y, 0.02]} 
              position={[0, -rec.position.y / 2, 0]}
            >
              <meshBasicMaterial 
                color={priorityColor}
                transparent
                opacity={0.6}
              />
            </Box>

            {/* Маркер на полу */}
            <Box 
              args={[0.4, 0.02, 0.4]} 
              position={[0, -rec.position.y + 0.01, 0]}
            >
              <meshBasicMaterial 
                color={priorityColor}
                transparent
                opacity={0.4}
              />
            </Box>

            {/* Информационная табличка с координатами */}
            <mesh position={[0, 0.4, 0]} rotation={[0, 0, 0]}>
              <planeGeometry args={[1.8, 0.6]} />
              <meshBasicMaterial 
                color="#000000" 
                transparent 
                opacity={0.85}
              />
            </mesh>
            
            {/* Индикатор приоритета */}
            <mesh position={[0, 0.7, 0.01]}>
              <planeGeometry args={[0.3, 0.1]} />
              <meshBasicMaterial 
                color={priorityColor}
                transparent 
                opacity={1.0}
              />
            </mesh>

            {/* Имитация текста с координатами */}
            <mesh position={[0, 0.5, 0.01]}>
              <planeGeometry args={[1.4, 0.08]} />
              <meshBasicMaterial 
                color="#ffffff"
                transparent 
                opacity={0.9}
              />
            </mesh>
            
            <mesh position={[0, 0.35, 0.01]}>
              <planeGeometry args={[1.2, 0.06]} />
              <meshBasicMaterial 
                color="#cccccc"
                transparent 
                opacity={0.8}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Улучшенный компонент тепловой карты
function HeatmapOverlay({ room, lights }: { room: RoomConfig; lights: LightSource[] }) {
  const heatmapData = useMemo(() => {
    // Создаем сетку точек для расчета освещенности
    const gridSize = 0.5; // Размер ячейки в метрах
    const points = [];
    
    for (let x = 0; x <= room.dimensions.length; x += gridSize) {
      for (let z = 0; z <= room.dimensions.width; z += gridSize) {
        // Простой расчет освещенности (будет улучшен в следующих задачах)
        let totalIlluminance = 0;
        
        lights.forEach(light => {
          if (light.isActive) {
            const distance = Math.sqrt(
              Math.pow(x - light.position.x, 2) + 
              Math.pow(0 - light.position.y, 2) + 
              Math.pow(z - light.position.z, 2)
            );
            // Закон обратных квадратов
            const illuminance = light.intensity / (4 * Math.PI * Math.pow(distance + 1, 2));
            totalIlluminance += illuminance;
          }
        });

        // Определяем цвет на основе уровня освещенности
        let color = '#0000FF'; // Синий для низкого освещения (<100 люкс)
        if (totalIlluminance > 500) {
          color = '#FF0000'; // Красный для высокого освещения (>500 люкс)
        } else if (totalIlluminance >= 300) {
          color = '#00FF00'; // Зеленый для оптимального освещения (300-500 люкс)
        }

        points.push({ x, z, color, illuminance: totalIlluminance });
      }
    }
    
    return points;
  }, [room.dimensions, lights]);

  return (
    <group>
      {heatmapData.map((point, index) => (
        <Box
          key={index}
          position={[point.x, 0.02, point.z]}
          args={[0.4, 0.01, 0.4]}
        >
          <meshBasicMaterial 
            color={point.color} 
            transparent 
            opacity={0.6}
          />
        </Box>
      ))}
    </group>
  );
}