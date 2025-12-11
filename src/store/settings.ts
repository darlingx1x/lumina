// Store для настроек приложения и персистентности данных

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AppSettings, ProjectData, Notification } from '../types/ui';

interface SettingsState {
  // Настройки приложения
  settings: AppSettings;
  
  // Проекты
  currentProject: ProjectData | null;
  savedProjects: ProjectData[];
  
  // Уведомления
  notifications: Notification[];
  
  // Состояние автосохранения
  autoSaveEnabled: boolean;
  lastSaved: Date | null;
  hasUnsavedChanges: boolean;
  
  // Actions для настроек
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;
  
  // Actions для проектов
  createProject: (name: string, description?: string) => void;
  loadProject: (projectId: string) => void;
  saveProject: () => void;
  saveProjectAs: (name: string, description?: string) => void;
  deleteProject: (projectId: string) => void;
  exportProject: (projectId: string) => string;
  importProject: (projectData: string) => void;
  
  // Actions для уведомлений
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  
  // Actions для автосохранения
  setAutoSave: (enabled: boolean) => void;
  markAsChanged: () => void;
  markAsSaved: () => void;
  
  // Утилиты
  getProjectById: (id: string) => ProjectData | undefined;
  getRecentProjects: (limit?: number) => ProjectData[];
}

// Настройки по умолчанию
const defaultSettings: AppSettings = {
  language: 'ru',
  units: 'metric',
  theme: 'dark',
  autoSave: true,
  showTooltips: true,
  renderQuality: 'medium'
};

// Генератор ID для проектов
const generateProjectId = (): string => {
  return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Генератор ID для уведомлений
const generateNotificationId = (): string => {
  return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Начальное состояние
        settings: defaultSettings,
        currentProject: null,
        savedProjects: [],
        notifications: [],
        autoSaveEnabled: true,
        lastSaved: null,
        hasUnsavedChanges: false,
        
        // Actions для настроек
        updateSettings: (newSettings) => set((state) => ({
          settings: { ...state.settings, ...newSettings }
        })),
        
        resetSettings: () => set({ settings: defaultSettings }),
        
        // Actions для проектов
        createProject: (name, description) => {
          const newProject: ProjectData = {
            version: '1.0.0',
            name,
            description,
            room: null, // Будет заполнено из основного store
            furniture: [],
            lights: [],
            settings: get().settings,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          set((state) => ({
            currentProject: newProject,
            hasUnsavedChanges: true
          }));
        },
        
        loadProject: (projectId) => {
          const project = get().getProjectById(projectId);
          if (project) {
            set({
              currentProject: project,
              hasUnsavedChanges: false
            });
          }
        },
        
        saveProject: () => {
          const state = get();
          if (!state.currentProject) return;
          
          const updatedProject = {
            ...state.currentProject,
            updatedAt: new Date()
          };
          
          set((state) => {
            const existingIndex = state.savedProjects.findIndex(
              p => p.name === updatedProject.name
            );
            
            let newSavedProjects;
            if (existingIndex >= 0) {
              newSavedProjects = [...state.savedProjects];
              newSavedProjects[existingIndex] = updatedProject;
            } else {
              newSavedProjects = [...state.savedProjects, updatedProject];
            }
            
            return {
              currentProject: updatedProject,
              savedProjects: newSavedProjects,
              lastSaved: new Date(),
              hasUnsavedChanges: false
            };
          });
        },
        
        saveProjectAs: (name, description) => {
          const state = get();
          if (!state.currentProject) return;
          
          const newProject: ProjectData = {
            ...state.currentProject,
            name,
            description,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          set((state) => ({
            currentProject: newProject,
            savedProjects: [...state.savedProjects, newProject],
            lastSaved: new Date(),
            hasUnsavedChanges: false
          }));
        },
        
        deleteProject: (projectId) => {
          set((state) => ({
            savedProjects: state.savedProjects.filter(p => 
              `${p.name}_${p.createdAt.getTime()}` !== projectId
            ),
            currentProject: state.currentProject?.name === projectId ? null : state.currentProject
          }));
        },
        
        exportProject: (projectId) => {
          const project = get().getProjectById(projectId);
          if (!project) return '';
          
          return JSON.stringify(project, null, 2);
        },
        
        importProject: (projectData) => {
          try {
            const project: ProjectData = JSON.parse(projectData);
            
            // Валидация структуры проекта
            if (!project.name || !project.version) {
              throw new Error('Неверный формат файла проекта');
            }
            
            set((state) => ({
              savedProjects: [...state.savedProjects, {
                ...project,
                createdAt: new Date(project.createdAt),
                updatedAt: new Date(project.updatedAt)
              }]
            }));
            
            // Добавляем уведомление об успешном импорте
            get().addNotification({
              type: 'success',
              title: 'Проект импортирован',
              message: `Проект "${project.name}" успешно импортирован`,
              duration: 3000
            });
            
          } catch (error) {
            get().addNotification({
              type: 'error',
              title: 'Ошибка импорта',
              message: 'Не удалось импортировать проект. Проверьте формат файла.',
              duration: 5000
            });
          }
        },
        
        // Actions для уведомлений
        addNotification: (notification) => {
          const newNotification: Notification = {
            ...notification,
            id: generateNotificationId()
          };
          
          set((state) => ({
            notifications: [...state.notifications, newNotification]
          }));
          
          // Автоматическое удаление уведомления через указанное время
          if (notification.duration) {
            setTimeout(() => {
              get().removeNotification(newNotification.id);
            }, notification.duration);
          }
        },
        
        removeNotification: (id) => set((state) => ({
          notifications: state.notifications.filter(n => n.id !== id)
        })),
        
        clearNotifications: () => set({ notifications: [] }),
        
        // Actions для автосохранения
        setAutoSave: (enabled) => set({ autoSaveEnabled: enabled }),
        
        markAsChanged: () => set({ hasUnsavedChanges: true }),
        
        markAsSaved: () => set({ 
          hasUnsavedChanges: false,
          lastSaved: new Date()
        }),
        
        // Утилиты
        getProjectById: (id) => {
          return get().savedProjects.find(p => 
            `${p.name}_${p.createdAt.getTime()}` === id
          );
        },
        
        getRecentProjects: (limit = 5) => {
          return get().savedProjects
            .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
            .slice(0, limit);
        }
      }),
      {
        name: 'lumina-settings',
        // Сохраняем только настройки и проекты, исключаем уведомления
        partialize: (state) => ({
          settings: state.settings,
          savedProjects: state.savedProjects,
          autoSaveEnabled: state.autoSaveEnabled
        })
      }
    ),
    {
      name: 'settings-store'
    }
  )
);

// Хуки для удобного доступа
export const useSettings = () => useSettingsStore((state) => state.settings);
export const useCurrentProject = () => useSettingsStore((state) => state.currentProject);
export const useSavedProjects = () => useSettingsStore((state) => state.savedProjects);
export const useNotifications = () => useSettingsStore((state) => state.notifications);
export const useAutoSave = () => useSettingsStore((state) => ({
  enabled: state.autoSaveEnabled,
  lastSaved: state.lastSaved,
  hasUnsavedChanges: state.hasUnsavedChanges
}));