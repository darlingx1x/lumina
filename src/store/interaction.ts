// Zustand store для управления интерактивностью

import { create } from 'zustand';
import { Vector3, Euler } from 'three';
import {
  InteractionState,
  SelectionState,
  VisualSettings,
  HistoryState,
  HistoryAction,
  TransformSettings,
  Measurement,
  Layout
} from '../types/interaction';

// Store для состояния интерактивности
interface InteractionStore extends InteractionState {
  setMode: (mode: InteractionState['mode']) => void;
  setActiveGizmo: (gizmo: string | null) => void;
  setDragging: (isDragging: boolean, startPosition?: Vector3) => void;
  setSnapToGrid: (snap: boolean) => void;
  setGridSize: (size: number) => void;
  setFreeTransform: (free: boolean) => void;
  reset: () => void;
}

// Store для выделения объектов
interface SelectionStore extends SelectionState {
  selectObject: (objectId: string, multiSelect?: boolean) => void;
  deselectObject: (objectId: string) => void;
  clearSelection: () => void;
  setHoveredObject: (objectId: string | null) => void;
  isSelected: (objectId: string) => boolean;
  getSelectedCount: () => number;
}

// Store для визуальных настроек
interface VisualStore extends VisualSettings {
  setShowCeiling: (show: boolean) => void;
  setWallTransparency: (transparency: number) => void;
  setWireframeMode: (wireframe: boolean) => void;
  setXrayMode: (xray: boolean) => void;
  setShowGrid: (show: boolean) => void;
  setShowMeasurements: (show: boolean) => void;
  setOutlineColor: (color: string) => void;
  setHoverColor: (color: string) => void;
  resetToDefaults: () => void;
}

// Store для истории действий
interface HistoryStore extends HistoryState {
  addAction: (action: Omit<HistoryAction, 'id' | 'timestamp'>) => void;
  undo: () => HistoryAction | null;
  redo: () => HistoryAction | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearHistory: () => void;
}

// Store для измерений
interface MeasurementStore {
  measurements: Measurement[];
  activeMeasurement: Measurement | null;
  addMeasurement: (measurement: Omit<Measurement, 'id'>) => void;
  removeMeasurement: (id: string) => void;
  updateMeasurement: (id: string, updates: Partial<Measurement>) => void;
  setActiveMeasurement: (measurement: Measurement | null) => void;
  clearMeasurements: () => void;
  toggleMeasurementVisibility: (id: string) => void;
}

// Store для планировок
interface LayoutStore {
  layouts: Layout[];
  activeLayout: Layout | null;
  saveLayout: (layout: Omit<Layout, 'id' | 'createdAt'>) => void;
  loadLayout: (id: string) => void;
  deleteLayout: (id: string) => void;
  updateLayout: (id: string, updates: Partial<Layout>) => void;
  setActiveLayout: (layout: Layout | null) => void;
}

// Создание stores
export const useInteraction = create<InteractionStore>((set, get) => ({
  mode: 'select',
  activeGizmo: null,
  isDragging: false,
  dragStartPosition: null,
  snapToGrid: true,
  gridSize: 0.1,
  freeTransform: false,

  setMode: (mode) => set({ mode }),
  setActiveGizmo: (gizmo) => set({ activeGizmo: gizmo }),
  setDragging: (isDragging, startPosition) => set({ 
    isDragging, 
    dragStartPosition: startPosition || null 
  }),
  setSnapToGrid: (snap) => set({ snapToGrid: snap }),
  setGridSize: (size) => set({ gridSize: size }),
  setFreeTransform: (free) => set({ freeTransform: free }),
  reset: () => set({
    mode: 'select',
    activeGizmo: null,
    isDragging: false,
    dragStartPosition: null,
    freeTransform: false
  })
}));

export const useSelection = create<SelectionStore>((set, get) => ({
  selectedObjects: [],
  hoveredObject: null,
  multiSelect: false,
  selectionBox: null,

  selectObject: (objectId, multiSelect = false) => set((state) => {
    if (multiSelect) {
      const isAlreadySelected = state.selectedObjects.includes(objectId);
      return {
        selectedObjects: isAlreadySelected 
          ? state.selectedObjects.filter(id => id !== objectId)
          : [...state.selectedObjects, objectId],
        multiSelect: true
      };
    } else {
      return {
        selectedObjects: [objectId],
        multiSelect: false
      };
    }
  }),

  deselectObject: (objectId) => set((state) => ({
    selectedObjects: state.selectedObjects.filter(id => id !== objectId)
  })),

  clearSelection: () => set({ 
    selectedObjects: [], 
    multiSelect: false,
    selectionBox: null 
  }),

  setHoveredObject: (objectId) => set({ hoveredObject: objectId }),

  isSelected: (objectId) => get().selectedObjects.includes(objectId),

  getSelectedCount: () => get().selectedObjects.length
}));

export const useVisualSettings = create<VisualStore>((set) => ({
  showCeiling: true,
  wallTransparency: 0,
  wireframeMode: false,
  xrayMode: false,
  showGrid: true,
  showMeasurements: true,
  outlineColor: '#00ff00',
  hoverColor: '#ffff00',
  selectionColor: '#00ff00',
  errorColor: '#ff0000',

  setShowCeiling: (show) => set({ showCeiling: show }),
  setWallTransparency: (transparency) => set({ 
    wallTransparency: Math.max(0, Math.min(100, transparency)) 
  }),
  setWireframeMode: (wireframe) => set({ wireframeMode: wireframe }),
  setXrayMode: (xray) => set({ xrayMode: xray }),
  setShowGrid: (show) => set({ showGrid: show }),
  setShowMeasurements: (show) => set({ showMeasurements: show }),
  setOutlineColor: (color) => set({ outlineColor: color }),
  setHoverColor: (color) => set({ hoverColor: color }),

  resetToDefaults: () => set({
    showCeiling: true,
    wallTransparency: 0,
    wireframeMode: false,
    xrayMode: false,
    showGrid: true,
    showMeasurements: true,
    outlineColor: '#00ff00',
    hoverColor: '#ffff00',
    selectionColor: '#00ff00',
    errorColor: '#ff0000'
  })
}));

export const useHistory = create<HistoryStore>((set, get) => ({
  actions: [],
  currentIndex: -1,
  maxHistorySize: 50,

  addAction: (actionData) => set((state) => {
    const newAction: HistoryAction = {
      ...actionData,
      id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };

    // Удаляем все действия после текущего индекса (для случая undo -> new action)
    const newActions = state.actions.slice(0, state.currentIndex + 1);
    newActions.push(newAction);

    // Ограничиваем размер истории
    if (newActions.length > state.maxHistorySize) {
      newActions.shift();
    }

    return {
      actions: newActions,
      currentIndex: newActions.length - 1
    };
  }),

  undo: () => {
    const state = get();
    if (state.currentIndex >= 0) {
      const action = state.actions[state.currentIndex];
      set({ currentIndex: state.currentIndex - 1 });
      return action;
    }
    return null;
  },

  redo: () => {
    const state = get();
    if (state.currentIndex < state.actions.length - 1) {
      const newIndex = state.currentIndex + 1;
      const action = state.actions[newIndex];
      set({ currentIndex: newIndex });
      return action;
    }
    return null;
  },

  canUndo: () => get().currentIndex >= 0,
  canRedo: () => get().currentIndex < get().actions.length - 1,

  clearHistory: () => set({ actions: [], currentIndex: -1 })
}));

export const useMeasurements = create<MeasurementStore>((set, get) => ({
  measurements: [],
  activeMeasurement: null,

  addMeasurement: (measurementData) => set((state) => {
    const newMeasurement: Measurement = {
      ...measurementData,
      id: `measurement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    return {
      measurements: [...state.measurements, newMeasurement]
    };
  }),

  removeMeasurement: (id) => set((state) => ({
    measurements: state.measurements.filter(m => m.id !== id),
    activeMeasurement: state.activeMeasurement?.id === id ? null : state.activeMeasurement
  })),

  updateMeasurement: (id, updates) => set((state) => ({
    measurements: state.measurements.map(m => 
      m.id === id ? { ...m, ...updates } : m
    )
  })),

  setActiveMeasurement: (measurement) => set({ activeMeasurement: measurement }),

  clearMeasurements: () => set({ measurements: [], activeMeasurement: null }),

  toggleMeasurementVisibility: (id) => set((state) => ({
    measurements: state.measurements.map(m =>
      m.id === id ? { ...m, visible: !m.visible } : m
    )
  }))
}));

export const useLayouts = create<LayoutStore>((set, get) => ({
  layouts: [],
  activeLayout: null,

  saveLayout: (layoutData) => set((state) => {
    const newLayout: Layout = {
      ...layoutData,
      id: `layout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    return {
      layouts: [...state.layouts, newLayout]
    };
  }),

  loadLayout: (id) => {
    const layout = get().layouts.find(l => l.id === id);
    if (layout) {
      set({ activeLayout: layout });
    }
  },

  deleteLayout: (id) => set((state) => ({
    layouts: state.layouts.filter(l => l.id !== id),
    activeLayout: state.activeLayout?.id === id ? null : state.activeLayout
  })),

  updateLayout: (id, updates) => set((state) => ({
    layouts: state.layouts.map(l =>
      l.id === id ? { ...l, ...updates } : l
    ),
    activeLayout: state.activeLayout?.id === id 
      ? { ...state.activeLayout, ...updates } 
      : state.activeLayout
  })),

  setActiveLayout: (layout) => set({ activeLayout: layout })
}));