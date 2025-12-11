// KeyboardManager - компонент для обработки клавиатурных сочетаний

import React, { useEffect, useCallback } from 'react';
import { useSelection, useInteraction, useHistory } from '../../store';
import { KeyboardHandlers } from '../../types/interaction';

interface KeyboardManagerProps {
  onDelete?: (objectId: string) => void;
  onDuplicate?: (objectId: string) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  children?: React.ReactNode;
}

export function KeyboardManager({ 
  onDelete, 
  onDuplicate, 
  onUndo, 
  onRedo,
  children 
}: KeyboardManagerProps) {
  const { selectedObjects, clearSelection } = useSelection();
  const { mode, setMode, setFreeTransform } = useInteraction();
  const { undo, redo, canUndo, canRedo } = useHistory();

  // Обработчик удаления объекта
  const handleDelete = useCallback(() => {
    if (selectedObjects.length === 0) return;
    
    selectedObjects.forEach(objectId => {
      console.log('🗑️ Удаление объекта:', objectId);
      onDelete?.(objectId);
    });
    
    clearSelection();
  }, [selectedObjects, onDelete, clearSelection]);

  // Обработчик дублирования объекта
  const handleDuplicate = useCallback(() => {
    if (selectedObjects.length !== 1) return;
    
    const objectId = selectedObjects[0];
    console.log('📋 Дублирование объекта:', objectId);
    onDuplicate?.(objectId);
  }, [selectedObjects, onDuplicate]);

  // Обработчик отмены действия
  const handleUndo = useCallback(() => {
    if (!canUndo()) return;
    
    const action = undo();
    console.log('↶ Отмена действия:', action);
    onUndo?.();
  }, [canUndo, undo, onUndo]);

  // Обработчик повтора действия
  const handleRedo = useCallback(() => {
    if (!canRedo()) return;
    
    const action = redo();
    console.log('↷ Повтор действия:', action);
    onRedo?.();
  }, [canRedo, redo, onRedo]);

  // Обработчик активации режима перемещения
  const handleMoveMode = useCallback(() => {
    if (selectedObjects.length === 0) return;
    
    setMode('move');
    console.log('🔄 Активирован режим перемещения');
  }, [selectedObjects.length, setMode]);

  // Обработчик активации режима поворота
  const handleRotateMode = useCallback(() => {
    if (selectedObjects.length === 0) return;
    
    setMode('rotate');
    console.log('🔄 Активирован режим поворота');
  }, [selectedObjects.length, setMode]);

  // Обработчик активации режима масштабирования
  const handleScaleMode = useCallback(() => {
    if (selectedObjects.length === 0) return;
    
    setMode('scale');
    console.log('🔄 Активирован режим масштабирования');
  }, [selectedObjects.length, setMode]);

  // Обработчик отмены/выхода
  const handleEscape = useCallback(() => {
    clearSelection();
    setMode('select');
    console.log('🚫 Отмена выделения и возврат в режим выделения');
  }, [clearSelection, setMode]);

  // Основной обработчик клавиатурных событий
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Игнорируем события если фокус на input элементах
      if (event.target instanceof HTMLInputElement || 
          event.target instanceof HTMLTextAreaElement) {
        return;
      }

      const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
      const isModifierPressed = ctrlKey || metaKey;

      switch (key.toLowerCase()) {
        case 'delete':
        case 'backspace':
          event.preventDefault();
          handleDelete();
          break;

        case 'z':
          if (isModifierPressed && !shiftKey) {
            event.preventDefault();
            handleUndo();
          } else if (isModifierPressed && shiftKey) {
            event.preventDefault();
            handleRedo();
          }
          break;

        case 'y':
          if (isModifierPressed) {
            event.preventDefault();
            handleRedo();
          }
          break;

        case 'd':
          if (isModifierPressed) {
            event.preventDefault();
            handleDuplicate();
          }
          break;

        case 'g':
          if (!isModifierPressed) {
            event.preventDefault();
            handleMoveMode();
          }
          break;

        case 'r':
          if (!isModifierPressed) {
            event.preventDefault();
            handleRotateMode();
          }
          break;

        case 's':
          if (!isModifierPressed) {
            event.preventDefault();
            handleScaleMode();
          }
          break;

        case 'escape':
          event.preventDefault();
          handleEscape();
          break;

        case 'shift':
          setFreeTransform(true);
          break;

        case 'a':
          if (isModifierPressed) {
            event.preventDefault();
            // TODO: Выделить все объекты
            console.log('🎯 Выделить все (не реализовано)');
          }
          break;

        default:
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const { key } = event;

      switch (key.toLowerCase()) {
        case 'shift':
          setFreeTransform(false);
          break;
        default:
          break;
      }
    };

    // Добавляем обработчики событий
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    handleDelete,
    handleDuplicate,
    handleUndo,
    handleRedo,
    handleMoveMode,
    handleRotateMode,
    handleScaleMode,
    handleEscape,
    setFreeTransform
  ]);

  // Логирование изменений состояния для отладки
  useEffect(() => {
    console.log('⌨️ Состояние клавиатурного управления:', {
      selectedCount: selectedObjects.length,
      mode,
      canUndo: canUndo(),
      canRedo: canRedo()
    });
  }, [selectedObjects.length, mode, canUndo, canRedo]);

  return <>{children}</>;
}

// Компонент для отображения подсказок по клавиатурным сочетаниям
export function KeyboardHints() {
  const { selectedObjects } = useSelection();
  const { mode } = useInteraction();
  const { canUndo, canRedo } = useHistory();

  return (
    <div className="absolute bottom-4 right-4 bg-black bg-opacity-75 text-white p-3 rounded-lg text-xs max-w-xs">
      <div className="font-semibold mb-2">Клавиатурные сочетания</div>
      
      <div className="space-y-1">
        {/* Основные команды */}
        <div className="text-gray-300">Основные:</div>
        <div>Esc - Отмена выделения</div>
        <div>Delete - Удалить объект</div>
        
        {/* Команды для выделенных объектов */}
        {selectedObjects.length > 0 && (
          <>
            <div className="text-gray-300 mt-2">Трансформация:</div>
            <div>G - Перемещение</div>
            <div>R - Поворот</div>
            <div>S - Масштаб</div>
            <div>Shift - Свободная трансформация</div>
          </>
        )}
        
        {/* Команды истории */}
        <div className="text-gray-300 mt-2">История:</div>
        <div className={canUndo() ? '' : 'text-gray-500'}>
          Ctrl+Z - Отменить
        </div>
        <div className={canRedo() ? '' : 'text-gray-500'}>
          Ctrl+Shift+Z - Повторить
        </div>
        
        {/* Команды дублирования */}
        {selectedObjects.length === 1 && (
          <>
            <div className="text-gray-300 mt-2">Редактирование:</div>
            <div>Ctrl+D - Дублировать</div>
          </>
        )}
        
        {/* Текущий режим */}
        <div className="text-gray-300 mt-2 pt-2 border-t border-gray-600">
          Режим: {mode === 'select' ? 'Выделение' :
                  mode === 'move' ? 'Перемещение' :
                  mode === 'rotate' ? 'Поворот' :
                  mode === 'scale' ? 'Масштаб' : mode}
        </div>
      </div>
    </div>
  );
}

// Хук для использования клавиатурных команд программно
export function useKeyboardCommands(): KeyboardHandlers {
  const { selectedObjects, clearSelection } = useSelection();
  const { setMode } = useInteraction();
  const { undo, redo } = useHistory();

  return {
    onDelete: useCallback((objectId: string) => {
      console.log('🗑️ Программное удаление:', objectId);
      // Здесь должна быть логика удаления объекта
    }, []),

    onUndo: useCallback(() => {
      const action = undo();
      console.log('↶ Программная отмена:', action);
      return action;
    }, [undo]),

    onRedo: useCallback(() => {
      const action = redo();
      console.log('↷ Программный повтор:', action);
      return action;
    }, [redo]),

    onDuplicate: useCallback((objectId: string) => {
      console.log('📋 Программное дублирование:', objectId);
      // Здесь должна быть логика дублирования объекта
    }, []),

    onMoveMode: useCallback(() => {
      if (selectedObjects.length > 0) {
        setMode('move');
      }
    }, [selectedObjects.length, setMode]),

    onRotateMode: useCallback(() => {
      if (selectedObjects.length > 0) {
        setMode('rotate');
      }
    }, [selectedObjects.length, setMode]),

    onEscape: useCallback(() => {
      clearSelection();
      setMode('select');
    }, [clearSelection, setMode])
  };
}