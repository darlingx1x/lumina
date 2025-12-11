// TransformControls - компонент для трансформации объектов с gizmo элементами

import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { TransformControls as DreiTransformControls } from '@react-three/drei';
import { Object3D, Vector3, Euler } from 'three';
import { useSelection, useInteraction, useHistory, useAppStore } from '../../store';
import { Transform } from '../../types/interaction';

interface TransformControlsProps {
  children?: React.ReactNode;
}

export function TransformControls({ children }: TransformControlsProps) {
  const transformRef = useRef<any>(null);
  const { scene, camera, gl } = useThree();
  
  const { selectedObjects, isSelected } = useSelection();
  const { 
    mode, 
    snapToGrid, 
    gridSize, 
    freeTransform, 
    setDragging,
    setFreeTransform 
  } = useInteraction();
  
  const { addAction } = useHistory();
  const updateFurniturePosition = useAppStore(state => state.updateFurniturePosition);
  const updateFurnitureRotation = useAppStore(state => state.updateFurnitureRotation);

  // Получаем выделенный объект для трансформации
  const selectedObject = useMemo(() => {
    if (selectedObjects.length !== 1) return null;
    
    const objectId = selectedObjects[0];
    // Ищем объект в сцене по ID
    const findObjectById = (obj: Object3D): Object3D | null => {
      if (obj.userData?.id === objectId || 
          obj.userData?.furnitureId === objectId ||
          obj.userData?.lightId === objectId) {
        return obj;
      }
      
      for (const child of obj.children) {
        const found = findObjectById(child);
        if (found) return found;
      }
      
      return null;
    };
    
    return findObjectById(scene);
  }, [selectedObjects, scene]);

  // Определяем режим трансформации на основе interaction mode
  const transformMode = useMemo(() => {
    switch (mode) {
      case 'move': return 'translate';
      case 'rotate': return 'rotate';
      case 'scale': return 'scale';
      default: return 'translate';
    }
  }, [mode]);

  // Функция привязки к сетке
  const snapToGridValue = useCallback((value: number, gridSize: number): number => {
    if (!snapToGrid || freeTransform) return value;
    return Math.round(value / gridSize) * gridSize;
  }, [snapToGrid, freeTransform, gridSize]);

  // Функция привязки углов поворота
  const snapToAngle = useCallback((angle: number, angleStep: number = Math.PI / 12): number => {
    if (!snapToGrid || freeTransform) return angle;
    return Math.round(angle / angleStep) * angleStep;
  }, [snapToGrid, freeTransform]);

  // Сохранение начального состояния для undo
  const initialTransform = useRef<Transform | null>(null);

  // Обработчик начала трансформации
  const handleTransformStart = useCallback(() => {
    if (!selectedObject) return;
    
    // Сохраняем начальное состояние
    initialTransform.current = {
      position: selectedObject.position.clone(),
      rotation: selectedObject.rotation.clone(),
      scale: selectedObject.scale.clone()
    };
    
    setDragging(true, selectedObject.position.clone());
    
    console.log('🎯 Начало трансформации:', {
      objectId: selectedObjects[0],
      mode: transformMode,
      initialPosition: selectedObject.position.toArray()
    });
  }, [selectedObject, selectedObjects, transformMode, setDragging]);

  // Обработчик процесса трансформации
  const handleTransformChange = useCallback(() => {
    if (!selectedObject || !transformRef.current) return;
    
    const objectId = selectedObjects[0];
    
    if (transformMode === 'translate') {
      // Применяем привязку к сетке для позиции
      const snappedPosition = new Vector3(
        snapToGridValue(selectedObject.position.x, gridSize),
        snapToGridValue(selectedObject.position.y, gridSize),
        snapToGridValue(selectedObject.position.z, gridSize)
      );
      
      selectedObject.position.copy(snappedPosition);
      
      // Обновляем позицию в store
      updateFurniturePosition(objectId, {
        x: snappedPosition.x,
        y: snappedPosition.y,
        z: snappedPosition.z
      });
      
    } else if (transformMode === 'rotate') {
      // Применяем привязку к углам для поворота
      const snappedRotation = new Euler(
        snapToAngle(selectedObject.rotation.x),
        snapToAngle(selectedObject.rotation.y),
        snapToAngle(selectedObject.rotation.z)
      );
      
      selectedObject.rotation.copy(snappedRotation);
      
      // Обновляем поворот в store
      updateFurnitureRotation(objectId, {
        x: snappedRotation.x * 180 / Math.PI,
        y: snappedRotation.y * 180 / Math.PI,
        z: snappedRotation.z * 180 / Math.PI
      });
    }
    
  }, [
    selectedObject, 
    selectedObjects, 
    transformMode, 
    snapToGridValue, 
    snapToAngle, 
    gridSize,
    updateFurniturePosition,
    updateFurnitureRotation
  ]);

  // Обработчик завершения трансформации
  const handleTransformEnd = useCallback(() => {
    if (!selectedObject || !initialTransform.current) return;
    
    const objectId = selectedObjects[0];
    const finalTransform: Transform = {
      position: selectedObject.position.clone(),
      rotation: selectedObject.rotation.clone(),
      scale: selectedObject.scale.clone()
    };
    
    // Добавляем действие в историю для undo
    addAction({
      type: transformMode === 'translate' ? 'move' : 
            transformMode === 'rotate' ? 'rotate' : 'scale',
      objectId,
      beforeState: initialTransform.current,
      afterState: finalTransform
    });
    
    setDragging(false);
    initialTransform.current = null;
    
    console.log('✅ Трансформация завершена:', {
      objectId,
      mode: transformMode,
      finalPosition: selectedObject.position.toArray(),
      finalRotation: selectedObject.rotation.toArray()
    });
    
  }, [
    selectedObject, 
    selectedObjects, 
    transformMode, 
    addAction, 
    setDragging
  ]);

  // Обработка клавиатурных модификаторов
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        setFreeTransform(true);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        setFreeTransform(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [setFreeTransform]);

  // Обновляем объект трансформации при изменении выделения
  useEffect(() => {
    if (transformRef.current && selectedObject) {
      transformRef.current.attach(selectedObject);
    } else if (transformRef.current) {
      transformRef.current.detach();
    }
  }, [selectedObject]);

  // Не показываем gizmo если нет выделенного объекта или режим не подходящий
  if (!selectedObject || !['move', 'rotate', 'scale'].includes(mode)) {
    return <>{children}</>;
  }

  return (
    <>
      <DreiTransformControls
        ref={transformRef}
        object={selectedObject}
        mode={transformMode}
        enabled={true}
        showX={true}
        showY={transformMode !== 'rotate'} // Скрываем Y для поворота (обычно поворачиваем только по Y)
        showZ={true}
        size={1}
        space="world"
        translationSnap={snapToGrid && !freeTransform ? gridSize : null}
        rotationSnap={snapToGrid && !freeTransform ? Math.PI / 12 : null} // 15 градусов
        scaleSnap={snapToGrid && !freeTransform ? 0.1 : null}
        onObjectChange={handleTransformChange}
        onMouseDown={handleTransformStart}
        onMouseUp={handleTransformEnd}
      />
      {children}
    </>
  );
}

// Компонент для отображения информации о трансформации
export function TransformInfo() {
  const { selectedObjects } = useSelection();
  const { mode, snapToGrid, gridSize, freeTransform } = useInteraction();
  
  if (selectedObjects.length !== 1 || !['move', 'rotate', 'scale'].includes(mode)) {
    return null;
  }

  return (
    <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-3 rounded-lg text-sm">
      <div className="font-semibold mb-2">
        Режим: {mode === 'move' ? 'Перемещение' : 
                mode === 'rotate' ? 'Поворот' : 'Масштаб'}
      </div>
      
      <div className="space-y-1 text-xs">
        <div>Привязка к сетке: {snapToGrid ? 'Вкл' : 'Выкл'}</div>
        {snapToGrid && (
          <div>Размер сетки: {gridSize}м</div>
        )}
        <div>Свободная трансформация: {freeTransform ? 'Вкл (Shift)' : 'Выкл'}</div>
      </div>
      
      <div className="mt-2 pt-2 border-t border-gray-600 text-xs text-gray-300">
        <div>G - Перемещение</div>
        <div>R - Поворот</div>
        <div>S - Масштаб</div>
        <div>Shift - Свободная трансформация</div>
        <div>Esc - Отмена</div>
      </div>
    </div>
  );
}

// Хук для управления трансформацией
export function useTransformControls() {
  const selection = useSelection();
  const interaction = useInteraction();
  const history = useHistory();
  
  const canTransform = selection.selectedObjects.length === 1;
  const isTransforming = interaction.isDragging;
  
  const startMove = useCallback(() => {
    if (canTransform) {
      interaction.setMode('move');
    }
  }, [canTransform, interaction]);
  
  const startRotate = useCallback(() => {
    if (canTransform) {
      interaction.setMode('rotate');
    }
  }, [canTransform, interaction]);
  
  const startScale = useCallback(() => {
    if (canTransform) {
      interaction.setMode('scale');
    }
  }, [canTransform, interaction]);
  
  const cancelTransform = useCallback(() => {
    interaction.setMode('select');
    interaction.setDragging(false);
  }, [interaction]);
  
  return {
    canTransform,
    isTransforming,
    mode: interaction.mode,
    snapToGrid: interaction.snapToGrid,
    gridSize: interaction.gridSize,
    freeTransform: interaction.freeTransform,
    startMove,
    startRotate,
    startScale,
    cancelTransform,
    toggleSnapToGrid: () => interaction.setSnapToGrid(!interaction.snapToGrid),
    setGridSize: interaction.setGridSize,
    canUndo: history.canUndo(),
    canRedo: history.canRedo(),
    undo: history.undo,
    redo: history.redo
  };
}