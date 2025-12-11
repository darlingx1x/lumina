// Типы для 3D сцены и рендеринга

import { Vector3 } from './index';

// Материалы для 3D объектов
export interface Material3D {
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}

// Геометрия 3D объектов
export interface Geometry3D {
  type: 'box' | 'sphere' | 'cylinder' | 'plane' | 'custom';
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  segments?: {
    width: number;
    height: number;
    depth: number;
  };
}

// 3D объект в сцене
export interface SceneObject3D {
  id: string;
  name: string;
  type: 'room' | 'furniture' | 'light' | 'helper';
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  geometry: Geometry3D;
  material: Material3D;
  visible: boolean;
  castShadow: boolean;
  receiveShadow: boolean;
  userData?: any;
}

// Настройки камеры
export interface CameraSettings {
  position: Vector3;
  target: Vector3;
  fov: number;
  near: number;
  far: number;
  enablePan: boolean;
  enableZoom: boolean;
  enableRotate: boolean;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
}

// Настройки освещения сцены
export interface SceneLighting {
  ambient: {
    color: string;
    intensity: number;
  };
  directional: {
    color: string;
    intensity: number;
    position: Vector3;
    castShadow: boolean;
  };
  shadows: {
    enabled: boolean;
    type: 'basic' | 'pcf' | 'pcfsoft';
    mapSize: number;
    camera: {
      near: number;
      far: number;
      left: number;
      right: number;
      top: number;
      bottom: number;
    };
  };
}

// Настройки рендеринга
export interface RenderSettings {
  antialias: boolean;
  shadowMap: {
    enabled: boolean;
    type: 'basic' | 'pcf' | 'pcfsoft' | 'vsm';
  };
  toneMapping: 'none' | 'linear' | 'reinhard' | 'cineon' | 'aces';
  toneMappingExposure: number;
  outputColorSpace: 'srgb' | 'rec2020';
  physicallyCorrectLights: boolean;
}

// Анимация объектов
export interface Animation3D {
  id: string;
  objectId: string;
  type: 'position' | 'rotation' | 'scale' | 'material';
  from: any;
  to: any;
  duration: number;
  easing: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
  loop: boolean;
  autoStart: boolean;
}

// Интерактивность объектов
export interface InteractionHandler {
  objectId: string;
  events: {
    onClick?: (event: any) => void;
    onHover?: (event: any) => void;
    onDrag?: (event: any) => void;
    onDragStart?: (event: any) => void;
    onDragEnd?: (event: any) => void;
  };
}

// Хелперы для отладки
export interface SceneHelpers {
  grid: {
    visible: boolean;
    size: number;
    divisions: number;
    color: string;
  };
  axes: {
    visible: boolean;
    size: number;
  };
  lights: {
    visible: boolean;
    size: number;
  };
  shadows: {
    visible: boolean;
  };
}

// Состояние 3D сцены
export interface SceneState {
  objects: SceneObject3D[];
  camera: CameraSettings;
  lighting: SceneLighting;
  render: RenderSettings;
  animations: Animation3D[];
  interactions: InteractionHandler[];
  helpers: SceneHelpers;
  isLoading: boolean;
  error: string | null;
}