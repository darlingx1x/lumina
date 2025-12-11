// Типы для интерактивности и трансформации объектов

import { Vector3, Euler } from 'three';

// Базовые типы трансформации
export interface Transform {
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
}

// Состояние интерактивности
export interface InteractionState {
  mode: 'select' | 'move' | 'rotate' | 'scale' | 'measure';
  activeGizmo: string | null;
  isDragging: boolean;
  dragStartPosition: Vector3 | null;
  snapToGrid: boolean;
  gridSize: number;
  freeTransform: boolean; // Для режима без привязки (Shift)
}

// Состояние выделения объектов
export interface SelectionState {
  selectedObjects: string[];
  hoveredObject: string | null;
  multiSelect: boolean;
  selectionBox: BoundingBox | null;
}

// Ограничивающий прямоугольник
export interface BoundingBox {
  min: Vector3;
  max: Vector3;
  center: Vector3;
  size: Vector3;
}

// Результат обнаружения коллизий
export interface CollisionResult {
  hasCollision: boolean;
  collidingObjects: string[];
  penetrationDepth: number;
  correctionVector: Vector3;
}

// Настройки визуализации
export interface VisualSettings {
  showCeiling: boolean;
  wallTransparency: number; // 0-100%
  wireframeMode: boolean;
  xrayMode: boolean;
  showGrid: boolean;
  showMeasurements: boolean;
  outlineColor: string;
  hoverColor: string;
  selectionColor: string;
  errorColor: string;
}

// Измерение
export interface Measurement {
  id: string;
  type: 'distance' | 'area' | 'angle';
  points: Vector3[];
  value: number;
  unit: 'meters' | 'centimeters';
  label: string;
  visible: boolean;
  color: string;
}

// Планировка
export interface Layout {
  id: string;
  name: string;
  description: string;
  furniture: any[]; // Будет типизировано позже
  createdAt: Date;
  thumbnail?: string;
}

// История действий для undo/redo
export interface HistoryAction {
  id: string;
  type: 'move' | 'rotate' | 'scale' | 'add' | 'remove' | 'duplicate';
  objectId: string;
  beforeState: any;
  afterState: any;
  timestamp: Date;
}

// Состояние истории
export interface HistoryState {
  actions: HistoryAction[];
  currentIndex: number;
  maxHistorySize: number;
}

// Обработчики событий клавиатуры
export interface KeyboardHandlers {
  onDelete: (objectId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDuplicate: (objectId: string) => void;
  onMoveMode: () => void;
  onRotateMode: () => void;
  onEscape: () => void;
}

// Настройки трансформации
export interface TransformSettings {
  snapToGrid: boolean;
  gridSize: number;
  rotationStep: number; // в градусах
  enableCollisionDetection: boolean;
  showPreview: boolean;
  animationDuration: number;
}

// Событие трансформации
export interface TransformEvent {
  objectId: string;
  type: 'start' | 'update' | 'end';
  transform: Transform;
  isValid: boolean;
  collisions?: CollisionResult;
}

// Настройки gizmo
export interface GizmoSettings {
  size: number;
  opacity: number;
  showAxes: boolean;
  showPlanes: boolean;
  enableRotation: boolean;
  enableScaling: boolean;
}