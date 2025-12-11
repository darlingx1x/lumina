import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { 
  RoomConfig, 
  FurnitureItem, 
  LightSource, 
  LightingAnalysis, 
  EnergyAnalysis, 
  HeatmapPoint,
  Vector3
} from '../types';
import { RoomType, LightType, LIGHTING_STANDARDS } from '../types';
import type { UIState } from '../types/ui';
import type { UnifiedColor, ColorState } from '../types/color';
import { calculateLRV, createUnifiedColorFromHex } from '../utils/colorConversion';

// Интерфейс основного состояния приложения
interface AppState {
  // Конфигурация помещения
  room: RoomConfig;
  
  // Мебель и объекты
  furniture: FurnitureItem[];
  
  // Источники света
  lights: LightSource[];
  
  // Результаты анализа
  lightingAnalysis: LightingAnalysis | null;
  energyAnalysis: EnergyAnalysis | null;
  heatmapData: HeatmapPoint[];
  
  // UI состояние
  ui: UIState;
  
  // Состояние цветового контроля
  colorState: ColorState;
  
  // Вычисляемые значения (селекторы)
  getRoomArea: () => number;
  getTotalLumens: () => number;
  getTotalPower: () => number;
  getTargetLux: () => number;
  getRequiredLumens: () => number;
  
  // Actions для помещения
  updateRoomDimensions: (dimensions: RoomConfig['dimensions']) => void;
  setRoomType: (roomType: RoomType) => void;
  setWallColor: (color: string | UnifiedColor) => void;
  setWallColorAdvanced: (color: UnifiedColor) => void;
  addWindow: (window: Omit<RoomConfig['windows'][0], 'id'>) => void;
  removeWindow: (windowId: string) => void;
  
  // Actions для мебели
  addFurniture: (furniture: Omit<FurnitureItem, 'id'>) => void;
  removeFurniture: (id: string) => void;
  updateFurniturePosition: (id: string, position: Vector3) => void;
  updateFurnitureRotation: (id: string, rotation: Vector3) => void;
  
  // Actions для освещения
  addLight: (light: Omit<LightSource, 'id'>) => void;
  removeLight: (id: string) => void;
  updateLightPosition: (id: string, position: Vector3) => void;
  updateLightIntensity: (id: string, intensity: number) => void;
  updateLightTemperature: (id: string, temperature: number) => void;
  toggleLight: (id: string) => void;
  
  // Actions для UI
  setSelectedFurniture: (id: string | null) => void;
  setSelectedLight: (id: string | null) => void;
  toggleDayMode: () => void;
  toggleHeatmapMode: () => void;
  setCalculating: (calculating: boolean) => void;
  setActivePanel: (panel: UIState['activePanel']) => void;
  
  // Actions для цветового контроля
  updateColorState: (colorState: Partial<ColorState>) => void;
  setColorPreview: (color: UnifiedColor | null) => void;
  applyColorPreview: () => void;
  cancelColorPreview: () => void;
  
  // Actions для анализа
  setLightingAnalysis: (analysis: LightingAnalysis | null) => void;
  setEnergyAnalysis: (analysis: EnergyAnalysis | null) => void;
  setHeatmapData: (data: HeatmapPoint[]) => void;
  
  // Утилитарные функции
  resetRoom: () => void;
  clearFurniture: () => void;
  clearLights: () => void;
  resetAnalysis: () => void;
  
  // Функции рекомендаций
  generateRecommendations: () => void;
  applyRecommendation: (recommendationId: string) => void;
}

// Функция для расчета LRV из hex цвета (legacy поддержка)
const calculateLRVFromHex = (hexColor: string): number => {
  const result = createUnifiedColorFromHex(hexColor);
  return result.success ? result.data.lrv : 50; // fallback значение
};

// Генератор уникальных ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Начальное состояние
const initialWallColor = createUnifiedColorFromHex('#f5f5f5');
const initialState = {
  room: {
    dimensions: { length: 5, width: 4, height: 2.7 },
    roomType: RoomType.LIVING,
    wallColor: '#f5f5f5',
    wallLRV: initialWallColor.success ? initialWallColor.data.lrv : 83,
    windows: []
  } as RoomConfig,
  
  furniture: [] as FurnitureItem[],
  lights: [] as LightSource[],
  
  lightingAnalysis: null,
  energyAnalysis: null,
  heatmapData: [] as HeatmapPoint[],
  
  ui: {
    selectedFurniture: null,
    selectedLight: null,
    isDayMode: true,
    isHeatmapMode: false,
    isCalculating: false,
    showShadowWarnings: true,
    showRecommendations: true,
    activePanel: 'room'
  } as UIState,
  
  colorState: {
    current: initialWallColor.success ? initialWallColor.data : {
      hex: '#F5F5F5',
      rgb: { r: 245, g: 245, b: 245 },
      hsl: { h: 0, s: 0, l: 96 },
      lrv: 83
    },
    format: 'hex' as const,
    isValid: true,
    preview: undefined
  } as ColorState
};

// Создание store
export const useAppStore = create<AppState>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,
      
      // Селекторы (вычисляемые значения)
      getRoomArea: () => {
        const { room } = get();
        return room.dimensions.length * room.dimensions.width;
      },
      
      getTotalLumens: () => {
        const { lights } = get();
        return lights
          .filter(light => light.isActive)
          .reduce((total, light) => total + light.intensity, 0);
      },
      
      getTotalPower: () => {
        const { lights } = get();
        return lights
          .filter(light => light.isActive)
          .reduce((total, light) => total + light.power, 0);
      },
      
      getTargetLux: () => {
        const { room } = get();
        const standards = LIGHTING_STANDARDS[room.roomType];
        return standards ? standards.optimalLux : 200;
      },
      
      getRequiredLumens: () => {
        const state = get();
        const area = state.getRoomArea();
        const targetLux = state.getTargetLux();
        const wallReflectance = state.room.wallLRV / 100;
        
        // Формула: (Площадь × ЦелевойЛюкс) ÷ (ОтражениеСтен × 0.5)
        return Math.round((area * targetLux) / (wallReflectance * 0.5));
      },
      
      // Actions для помещения
      updateRoomDimensions: (dimensions) => set((state) => ({
        room: { ...state.room, dimensions },
        // Сбрасываем анализ при изменении размеров
        lightingAnalysis: null,
        energyAnalysis: null,
        heatmapData: []
      })),
      
      setRoomType: (roomType) => set((state) => ({
        room: { ...state.room, roomType },
        lightingAnalysis: null
      })),
      
      setWallColor: (color) => set((state) => {
        if (typeof color === 'string') {
          // Legacy поддержка для строкового цвета
          const colorResult = createUnifiedColorFromHex(color);
          const unifiedColor = colorResult.success ? colorResult.data : state.colorState.current;
          
          return {
            room: { 
              ...state.room, 
              wallColor: color,
              wallLRV: unifiedColor.lrv
            },
            colorState: {
              ...state.colorState,
              current: unifiedColor
            },
            lightingAnalysis: null
          };
        } else {
          // Новый способ с UnifiedColor
          return {
            room: { 
              ...state.room, 
              wallColor: color.hex,
              wallLRV: color.lrv
            },
            colorState: {
              ...state.colorState,
              current: color
            },
            lightingAnalysis: null
          };
        }
      }),
      
      setWallColorAdvanced: (color) => set((state) => ({
        room: { 
          ...state.room, 
          wallColor: color.hex,
          wallLRV: color.lrv
        },
        colorState: {
          ...state.colorState,
          current: color
        },
        lightingAnalysis: null
      })),
      
      addWindow: (windowData) => set((state) => ({
        room: {
          ...state.room,
          windows: [...state.room.windows, { ...windowData, id: generateId() }]
        },
        lightingAnalysis: null
      })),
      
      removeWindow: (windowId) => set((state) => ({
        room: {
          ...state.room,
          windows: state.room.windows.filter(w => w.id !== windowId)
        },
        lightingAnalysis: null
      })),
      
      // Actions для мебели
      addFurniture: (furnitureData) => set((state) => ({
        furniture: [...state.furniture, { ...furnitureData, id: generateId() }],
        lightingAnalysis: null
      })),
      
      removeFurniture: (id) => set((state) => ({
        furniture: state.furniture.filter(f => f.id !== id),
        ui: {
          ...state.ui,
          selectedFurniture: state.ui.selectedFurniture === id ? null : state.ui.selectedFurniture
        },
        lightingAnalysis: null
      })),
      
      updateFurniturePosition: (id, position) => set((state) => ({
        furniture: state.furniture.map(f => 
          f.id === id ? { ...f, position } : f
        ),
        lightingAnalysis: null
      })),
      
      updateFurnitureRotation: (id, rotation) => set((state) => ({
        furniture: state.furniture.map(f => 
          f.id === id ? { ...f, rotation } : f
        ),
        lightingAnalysis: null
      })),
      
      // Actions для освещения
      addLight: (lightData) => set((state) => ({
        lights: [...state.lights, { ...lightData, id: generateId() }],
        lightingAnalysis: null,
        energyAnalysis: null
      })),
      
      removeLight: (id) => set((state) => ({
        lights: state.lights.filter(l => l.id !== id),
        ui: {
          ...state.ui,
          selectedLight: state.ui.selectedLight === id ? null : state.ui.selectedLight
        },
        lightingAnalysis: null,
        energyAnalysis: null
      })),
      
      updateLightPosition: (id, position) => set((state) => ({
        lights: state.lights.map(l => 
          l.id === id ? { ...l, position } : l
        ),
        lightingAnalysis: null
      })),
      
      updateLightIntensity: (id, intensity) => set((state) => ({
        lights: state.lights.map(l => 
          l.id === id ? { ...l, intensity } : l
        ),
        lightingAnalysis: null,
        energyAnalysis: null
      })),
      
      updateLightTemperature: (id, temperature) => set((state) => ({
        lights: state.lights.map(l => 
          l.id === id ? { ...l, temperature } : l
        ),
        lightingAnalysis: null
      })),
      
      toggleLight: (id) => set((state) => ({
        lights: state.lights.map(l => 
          l.id === id ? { ...l, isActive: !l.isActive } : l
        ),
        lightingAnalysis: null,
        energyAnalysis: null
      })),
      
      // Actions для UI
      setSelectedFurniture: (id) => set((state) => ({
        ui: { ...state.ui, selectedFurniture: id }
      })),
      
      setSelectedLight: (id) => set((state) => ({
        ui: { ...state.ui, selectedLight: id }
      })),
      
      toggleDayMode: () => set((state) => ({
        ui: { ...state.ui, isDayMode: !state.ui.isDayMode },
        lightingAnalysis: null,
        heatmapData: []
      })),
      
      toggleHeatmapMode: () => set((state) => ({
        ui: { ...state.ui, isHeatmapMode: !state.ui.isHeatmapMode }
      })),
      
      setCalculating: (calculating) => set((state) => ({
        ui: { ...state.ui, isCalculating: calculating }
      })),
      
      setActivePanel: (panel) => set((state) => ({
        ui: { ...state.ui, activePanel: panel }
      })),
      
      // Actions для цветового контроля
      updateColorState: (updates) => set((state) => ({
        colorState: { ...state.colorState, ...updates }
      })),
      
      setColorPreview: (color) => set((state) => ({
        colorState: { ...state.colorState, preview: color || undefined }
      })),
      
      applyColorPreview: () => set((state) => {
        if (state.colorState.preview) {
          return {
            room: {
              ...state.room,
              wallColor: state.colorState.preview.hex,
              wallLRV: state.colorState.preview.lrv
            },
            colorState: {
              ...state.colorState,
              current: state.colorState.preview,
              preview: undefined
            },
            lightingAnalysis: null
          };
        }
        return state;
      }),
      
      cancelColorPreview: () => set((state) => ({
        colorState: { ...state.colorState, preview: undefined }
      })),
      
      // Actions для анализа
      setLightingAnalysis: (analysis) => set({ lightingAnalysis: analysis }),
      setEnergyAnalysis: (analysis) => set({ energyAnalysis: analysis }),
      setHeatmapData: (data) => set({ heatmapData: data }),
      
      // Утилитарные функции
      resetRoom: () => set((state) => ({
        room: initialState.room,
        lightingAnalysis: null,
        energyAnalysis: null,
        heatmapData: []
      })),
      
      clearFurniture: () => set((state) => ({
        furniture: [],
        ui: { ...state.ui, selectedFurniture: null },
        lightingAnalysis: null
      })),
      
      clearLights: () => set((state) => ({
        lights: [],
        ui: { ...state.ui, selectedLight: null },
        lightingAnalysis: null,
        energyAnalysis: null,
        heatmapData: []
      })),
      
      resetAnalysis: () => set({
        lightingAnalysis: null,
        energyAnalysis: null,
        heatmapData: []
      }),
      
      // Функции рекомендаций
      generateRecommendations: () => {
        const state = get();
        // Импортируем функции рекомендаций динамически
        import('../engine/recommendations').then(({ generateTextualRecommendations, evaluateCurrentLighting }) => {
          const recommendations = generateTextualRecommendations(
            state.room,
            state.furniture,
            state.lights
          );
          
          const evaluation = evaluateCurrentLighting(
            state.room,
            state.furniture,
            state.lights
          );
          
          // Обновляем анализ освещения с рекомендациями
          set((currentState) => ({
            lightingAnalysis: {
              ...currentState.lightingAnalysis,
              totalLumens: currentState.getTotalLumens(),
              averageIlluminance: 0, // Будет рассчитано
              minIlluminance: 0,
              maxIlluminance: 0,
              uniformityRatio: 0,
              energyConsumption: currentState.getTotalPower(),
              shadowWarnings: [],
              recommendations,
              calculatedAt: new Date()
            } as LightingAnalysis
          }));
        });
      },
      
      applyRecommendation: (recommendationId: string) => {
        const state = get();
        const analysis = state.lightingAnalysis;
        
        if (!analysis) return;
        
        const recommendation = analysis.recommendations.find(r => r.id === recommendationId);
        if (!recommendation || !recommendation.suggestedLights.length) return;
        
        // Применяем рекомендацию - добавляем предложенные источники света
        const newLights: LightSource[] = recommendation.suggestedLights.map(lightData => ({
          id: generateId(),
          type: (lightData.type as any) || LightType.CEILING,
          position: lightData.position || { x: 2.5, y: 2.4, z: 2 },
          intensity: lightData.intensity || 1000,
          temperature: lightData.temperature || 3000,
          color: lightData.color || '#ffffff',
          isActive: lightData.isActive !== false,
          power: lightData.power || 12,
          efficiency: lightData.efficiency || 100,
          angle: lightData.angle
        }));
        
        set((currentState) => ({
          lights: [...currentState.lights, ...newLights],
          lightingAnalysis: null, // Сбрасываем анализ для пересчета
          energyAnalysis: null
        }));
      }
    })),
    {
      name: 'lumina-store'
    }
  )
);

// Хуки для удобного доступа к частям состояния
export const useRoom = () => useAppStore((state) => state.room);
export const useFurniture = () => useAppStore((state) => state.furniture);
export const useLights = () => useAppStore((state) => state.lights);
export const useUI = () => useAppStore((state) => state.ui);
export const useLightingAnalysis = () => useAppStore((state) => state.lightingAnalysis);
export const useEnergyAnalysis = () => useAppStore((state) => state.energyAnalysis);
export const useHeatmapData = () => useAppStore((state) => state.heatmapData);
export const useColorState = () => useAppStore((state) => state.colorState);

// Хуки для селекторов
export const useRoomArea = () => useAppStore((state) => state.getRoomArea());
export const useTotalLumens = () => useAppStore((state) => state.getTotalLumens());
export const useTotalPower = () => useAppStore((state) => state.getTotalPower());
export const useTargetLux = () => useAppStore((state) => state.getTargetLux());
export const useRequiredLumens = () => useAppStore((state) => state.getRequiredLumens());

// Экспорт новых интерактивных stores
export {
  useInteraction,
  useSelection,
  useVisualSettings,
  useHistory,
  useMeasurements,
  useLayouts
} from './interaction';