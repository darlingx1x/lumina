// SelectionManager - компонент для управления выделением объектов в 3D сцене

import React, { useRef, useCallback, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Raycaster, Vector2, Object3D, Intersection } from 'three';
import { useSelection, useInteraction } from '../../store';

interface SelectionManagerProps {
  children: React.ReactNode;
  onObjectClick?: (objectId: string, event: any) => void;
  onObjectHover?: (objectId: string | null, event: any) => void;
}

export function SelectionManager({ 
  children, 
  onObjectClick, 
  onObjectHover 
}: SelectionManagerProps) {
  const { camera, gl, scene } = useThree();
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());
  
  const { 
    selectObject, 
    setHoveredObject, 
    hoveredObject,
    selectedObjects,
    multiSelect 
  } = useSelection();
  
  const { mode, setMode } = useInteraction();

  // Функция для получения ID объекта из userData
  const getObjectId = useCallback((object: Object3D): string | null => {
    // Ищем ID в userData объекта или его родителей
    let current = object;
    while (current) {
      if (current.userData?.id) {
        return current.userData.id;
      }
      if (current.userData?.furnitureId) {
        return current.userData.furnitureId;
      }
      if (current.userData?.lightId) {
        return current.userData.lightId;
      }
      current = current.parent as Object3D;
      if (!current || current === scene) break;
    }
    return null;
  }, [scene]);

  // Функция для определения интерактивных объектов
  const isInteractiveObject = useCallback((object: Object3D): boolean => {
    const objectId = getObjectId(object);
    if (!objectId) return false;
    
    // Проверяем, что объект является мебелью или источником света
    return object.userData?.type === 'furniture' || 
           object.userData?.type === 'light' ||
           object.userData?.furnitureId ||
           object.userData?.lightId;
  }, [getObjectId]);

  // Функция raycasting для определения объектов под курсором
  const performRaycast = useCallback((clientX: number, clientY: number): Intersection[] => {
    const rect = gl.domElement.getBoundingClientRect();
    
    // Нормализуем координаты мыши к диапазону [-1, 1]
    mouse.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    
    // Обновляем raycaster
    raycaster.current.setFromCamera(mouse.current, camera);
    
    // Выполняем raycast по всем объектам сцены
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    
    // Фильтруем только интерактивные объекты
    return intersects.filter(intersect => isInteractiveObject(intersect.object));
  }, [camera, gl.domElement, scene.children, isInteractiveObject]);

  // Обработчик клика мыши
  const handlePointerDown = useCallback((event: PointerEvent) => {
    if (mode !== 'select') return;
    
    event.preventDefault();
    
    const intersects = performRaycast(event.clientX, event.clientY);
    
    if (intersects.length > 0) {
      const objectId = getObjectId(intersects[0].object);
      if (objectId) {
        // Определяем режим множественного выделения (Ctrl/Cmd)
        const isMultiSelect = event.ctrlKey || event.metaKey;
        
        selectObject(objectId, isMultiSelect);
        
        // Вызываем callback если предоставлен
        onObjectClick?.(objectId, {
          intersection: intersects[0],
          multiSelect: isMultiSelect,
          originalEvent: event
        });
        
        console.log(`🎯 Объект выделен: ${objectId}`, {
          multiSelect: isMultiSelect,
          totalSelected: selectedObjects.length
        });
      }
    } else {
      // Клик по пустому месту - снимаем выделение
      if (!event.ctrlKey && !event.metaKey) {
        selectObject('', false); // Очищаем выделение
      }
    }
  }, [mode, performRaycast, getObjectId, selectObject, onObjectClick, selectedObjects.length]);

  // Обработчик движения мыши для hover эффектов
  const handlePointerMove = useCallback((event: PointerEvent) => {
    if (mode !== 'select') return;
    
    const intersects = performRaycast(event.clientX, event.clientY);
    
    let newHoveredObject: string | null = null;
    
    if (intersects.length > 0) {
      newHoveredObject = getObjectId(intersects[0].object);
    }
    
    // Обновляем hover состояние только если оно изменилось
    if (newHoveredObject !== hoveredObject) {
      setHoveredObject(newHoveredObject);
      
      // Вызываем callback если предоставлен
      onObjectHover?.(newHoveredObject, {
        intersection: intersects[0] || null,
        originalEvent: event
      });
      
      if (newHoveredObject) {
        console.log(`👆 Hover: ${newHoveredObject}`);
      }
    }
  }, [mode, performRaycast, getObjectId, hoveredObject, setHoveredObject, onObjectHover]);

  // Обработчик выхода мыши из области canvas
  const handlePointerLeave = useCallback(() => {
    if (hoveredObject) {
      setHoveredObject(null);
      onObjectHover?.(null, null);
    }
  }, [hoveredObject, setHoveredObject, onObjectHover]);

  // Подписываемся на события мыши
  useEffect(() => {
    const canvas = gl.domElement;
    
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    
    return () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [gl.domElement, handlePointerDown, handlePointerMove, handlePointerLeave]);

  // Обработка клавиатурных сочетаний для выделения
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'Escape':
          // Снимаем все выделения
          selectObject('', false);
          setMode('select');
          break;
        case 'a':
        case 'A':
          if (event.ctrlKey || event.metaKey) {
            // Ctrl+A - выделить все (пока не реализовано)
            event.preventDefault();
            console.log('🔄 Выделить все (не реализовано)');
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectObject, setMode]);

  // Логирование изменений выделения для отладки
  useEffect(() => {
    console.log('🎯 Состояние выделения изменилось:', {
      selected: selectedObjects,
      hovered: hoveredObject,
      mode,
      multiSelect
    });
  }, [selectedObjects, hoveredObject, mode, multiSelect]);

  return <>{children}</>;
}

// Хук для использования в других компонентах
export function useObjectSelection() {
  const selection = useSelection();
  const interaction = useInteraction();
  
  return {
    ...selection,
    mode: interaction.mode,
    isSelectionMode: interaction.mode === 'select'
  };
}