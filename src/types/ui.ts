// UI состояние и типы

export interface UIState {
  selectedFurniture: string | null;
  selectedLight: string | null;
  isDayMode: boolean;
  isHeatmapMode: boolean;
  isCalculating: boolean;
  showShadowWarnings: boolean;
  showRecommendations: boolean;
  activePanel: 'room' | 'furniture' | 'lighting' | 'analysis';
}

// Типы для форм ввода
export interface RoomFormData {
  length: string;
  width: string;
  height: string;
  roomType: string;
  wallColor: string;
}

export interface LightFormData {
  type: string;
  intensity: string;
  temperature: string;
  power: string;
  x: string;
  y: string;
  z: string;
}

export interface FurnitureFormData {
  type: string;
  x: string;
  y: string;
  z: string;
  rotation: string;
}

// Типы для валидации
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidation {
  isValid: boolean;
  errors: ValidationError[];
}

// Типы для уведомлений
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  actions?: Array<{
    label: string;
    action: () => void;
  }>;
}

// Типы для модальных окон
export interface ModalState {
  isOpen: boolean;
  type: 'furniture' | 'light' | 'settings' | 'help' | null;
  data?: any;
}

// Типы для настроек приложения
export interface AppSettings {
  language: 'ru' | 'en';
  units: 'metric' | 'imperial';
  theme: 'dark' | 'light';
  autoSave: boolean;
  showTooltips: boolean;
  renderQuality: 'low' | 'medium' | 'high';
}

// Типы для экспорта/импорта
export interface ProjectData {
  version: string;
  name: string;
  description?: string;
  room: any; // будет типизировано позже
  furniture: any[];
  lights: any[];
  settings: AppSettings;
  createdAt: Date;
  updatedAt: Date;
}