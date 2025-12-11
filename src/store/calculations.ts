// Store слайс для управления расчетами и кэшированием результатов

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { 
  IlluminanceCalculation, 
  LRVCalculation, 
  ShadowAnalysis,
  HeatmapCalculation,
  EnergyCalculation 
} from '../types/calculations';

interface CalculationsState {
  // Кэш результатов расчетов
  illuminanceCache: Map<string, IlluminanceCalculation>;
  lrvCache: Map<string, LRVCalculation>;
  shadowCache: Map<string, ShadowAnalysis[]>;
  heatmapCache: Map<string, HeatmapCalculation>;
  energyCache: Map<string, EnergyCalculation>;
  
  // Состояние расчетов
  isCalculatingIlluminance: boolean;
  isCalculatingShadows: boolean;
  isCalculatingHeatmap: boolean;
  isCalculatingEnergy: boolean;
  
  // Прогресс расчетов
  calculationProgress: {
    current: number;
    total: number;
    stage: string;
  };
  
  // Ошибки расчетов
  calculationErrors: string[];
  
  // Actions
  setCalculatingIlluminance: (calculating: boolean) => void;
  setCalculatingShadows: (calculating: boolean) => void;
  setCalculatingHeatmap: (calculating: boolean) => void;
  setCalculatingEnergy: (calculating: boolean) => void;
  
  setCalculationProgress: (current: number, total: number, stage: string) => void;
  addCalculationError: (error: string) => void;
  clearCalculationErrors: () => void;
  
  // Кэш управление
  cacheIlluminance: (key: string, result: IlluminanceCalculation) => void;
  getCachedIlluminance: (key: string) => IlluminanceCalculation | undefined;
  
  cacheLRV: (key: string, result: LRVCalculation) => void;
  getCachedLRV: (key: string) => LRVCalculation | undefined;
  
  cacheShadows: (key: string, result: ShadowAnalysis[]) => void;
  getCachedShadows: (key: string) => ShadowAnalysis[] | undefined;
  
  cacheHeatmap: (key: string, result: HeatmapCalculation) => void;
  getCachedHeatmap: (key: string) => HeatmapCalculation | undefined;
  
  cacheEnergy: (key: string, result: EnergyCalculation) => void;
  getCachedEnergy: (key: string) => EnergyCalculation | undefined;
  
  clearAllCaches: () => void;
  clearCacheByType: (type: 'illuminance' | 'lrv' | 'shadows' | 'heatmap' | 'energy') => void;
  
  // Утилиты
  generateCacheKey: (...args: any[]) => string;
  getCacheStats: () => {
    illuminance: number;
    lrv: number;
    shadows: number;
    heatmap: number;
    energy: number;
    total: number;
  };
}

export const useCalculationsStore = create<CalculationsState>()(
  devtools((set, get) => ({
    // Начальное состояние
    illuminanceCache: new Map(),
    lrvCache: new Map(),
    shadowCache: new Map(),
    heatmapCache: new Map(),
    energyCache: new Map(),
    
    isCalculatingIlluminance: false,
    isCalculatingShadows: false,
    isCalculatingHeatmap: false,
    isCalculatingEnergy: false,
    
    calculationProgress: {
      current: 0,
      total: 0,
      stage: ''
    },
    
    calculationErrors: [],
    
    // Actions для состояния расчетов
    setCalculatingIlluminance: (calculating) => set({ isCalculatingIlluminance: calculating }),
    setCalculatingShadows: (calculating) => set({ isCalculatingShadows: calculating }),
    setCalculatingHeatmap: (calculating) => set({ isCalculatingHeatmap: calculating }),
    setCalculatingEnergy: (calculating) => set({ isCalculatingEnergy: calculating }),
    
    setCalculationProgress: (current, total, stage) => set({
      calculationProgress: { current, total, stage }
    }),
    
    addCalculationError: (error) => set((state) => ({
      calculationErrors: [...state.calculationErrors, error]
    })),
    
    clearCalculationErrors: () => set({ calculationErrors: [] }),
    
    // Кэш управление для освещенности
    cacheIlluminance: (key, result) => set((state) => {
      const newCache = new Map(state.illuminanceCache);
      newCache.set(key, result);
      return { illuminanceCache: newCache };
    }),
    
    getCachedIlluminance: (key) => {
      return get().illuminanceCache.get(key);
    },
    
    // Кэш управление для LRV
    cacheLRV: (key, result) => set((state) => {
      const newCache = new Map(state.lrvCache);
      newCache.set(key, result);
      return { lrvCache: newCache };
    }),
    
    getCachedLRV: (key) => {
      return get().lrvCache.get(key);
    },
    
    // Кэш управление для теней
    cacheShadows: (key, result) => set((state) => {
      const newCache = new Map(state.shadowCache);
      newCache.set(key, result);
      return { shadowCache: newCache };
    }),
    
    getCachedShadows: (key) => {
      return get().shadowCache.get(key);
    },
    
    // Кэш управление для тепловой карты
    cacheHeatmap: (key, result) => set((state) => {
      const newCache = new Map(state.heatmapCache);
      newCache.set(key, result);
      return { heatmapCache: newCache };
    }),
    
    getCachedHeatmap: (key) => {
      return get().heatmapCache.get(key);
    },
    
    // Кэш управление для энергии
    cacheEnergy: (key, result) => set((state) => {
      const newCache = new Map(state.energyCache);
      newCache.set(key, result);
      return { energyCache: newCache };
    }),
    
    getCachedEnergy: (key) => {
      return get().energyCache.get(key);
    },
    
    // Очистка кэшей
    clearAllCaches: () => set({
      illuminanceCache: new Map(),
      lrvCache: new Map(),
      shadowCache: new Map(),
      heatmapCache: new Map(),
      energyCache: new Map()
    }),
    
    clearCacheByType: (type) => set((state) => {
      switch (type) {
        case 'illuminance':
          return { illuminanceCache: new Map() };
        case 'lrv':
          return { lrvCache: new Map() };
        case 'shadows':
          return { shadowCache: new Map() };
        case 'heatmap':
          return { heatmapCache: new Map() };
        case 'energy':
          return { energyCache: new Map() };
        default:
          return state;
      }
    }),
    
    // Утилиты
    generateCacheKey: (...args) => {
      return JSON.stringify(args);
    },
    
    getCacheStats: () => {
      const state = get();
      return {
        illuminance: state.illuminanceCache.size,
        lrv: state.lrvCache.size,
        shadows: state.shadowCache.size,
        heatmap: state.heatmapCache.size,
        energy: state.energyCache.size,
        total: state.illuminanceCache.size + 
               state.lrvCache.size + 
               state.shadowCache.size + 
               state.heatmapCache.size + 
               state.energyCache.size
      };
    }
  }), {
    name: 'calculations-store'
  })
);