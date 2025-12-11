// VisualFeedback - компонент для визуальной обратной связи при взаимодействии с объектами

import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, EdgesGeometry, LineBasicMaterial, LineSegments, Color } from 'three';
import { useSelection, useVisualSettings } from '../../store';

interface VisualFeedbackProps {
  objectRef: React.RefObject<Mesh | null>;
  objectId: string;
  type?: 'furniture' | 'light';
}

export function VisualFeedback({ objectRef, objectId, type = 'furniture' }: VisualFeedbackProps) {
  const outlineRef = useRef<LineSegments>(null);
  const glowRef = useRef<Mesh>(null);
  
  const { selectedObjects, hoveredObject, isSelected } = useSelection();
  const { 
    outlineColor, 
    hoverColor, 
    selectionColor, 
    errorColor 
  } = useVisualSettings();

  // Определяем состояние объекта
  const isObjectSelected = isSelected(objectId);
  const isObjectHovered = hoveredObject === objectId;
  const hasError = false; // TODO: интегрировать с системой коллизий

  // Определяем цвет outline на основе состояния
  const currentOutlineColor = useMemo(() => {
    if (hasError) return errorColor;
    if (isObjectSelected) return selectionColor;
    if (isObjectHovered) return hoverColor;
    return null;
  }, [hasError, isObjectSelected, isObjectHovered, errorColor, selectionColor, hoverColor]);

  // Создаем геометрию outline
  const outlineGeometry = useMemo(() => {
    if (!objectRef.current?.geometry) return null;
    
    // Проверяем что геометрия имеет необходимые атрибуты
    const geometry = objectRef.current.geometry;
    if (!geometry.attributes?.position || !geometry.attributes.position.count) {
      return null;
    }
    
    try {
      return new EdgesGeometry(geometry);
    } catch (error) {
      console.warn('Не удалось создать EdgesGeometry:', error);
      return null;
    }
  }, [objectRef.current?.geometry]);

  // Создаем материал outline
  const outlineMaterial = useMemo(() => {
    if (!currentOutlineColor) return null;
    
    return new LineBasicMaterial({
      color: new Color(currentOutlineColor),
      linewidth: isObjectSelected ? 3 : 2,
      transparent: true,
      opacity: isObjectSelected ? 1.0 : 0.8
    });
  }, [currentOutlineColor, isObjectSelected]);

  // Обновляем outline при изменении состояния
  useEffect(() => {
    if (!outlineRef.current) return;

    if (currentOutlineColor && outlineGeometry && outlineMaterial) {
      // Показываем outline
      outlineRef.current.geometry = outlineGeometry;
      outlineRef.current.material = outlineMaterial;
      outlineRef.current.visible = true;
      
      // Копируем трансформацию от родительского объекта если он существует
      if (objectRef.current) {
        outlineRef.current.position.copy(objectRef.current.position);
        outlineRef.current.rotation.copy(objectRef.current.rotation);
        outlineRef.current.scale.copy(objectRef.current.scale);
      }
    } else {
      // Скрываем outline
      outlineRef.current.visible = false;
    }
  }, [currentOutlineColor, outlineGeometry, outlineMaterial]);

  // Анимация пульсации для выделенных объектов
  useFrame((state) => {
    if (!outlineRef.current || !isObjectSelected) return;
    
    const time = state.clock.elapsedTime;
    const pulseFactor = 0.8 + 0.2 * Math.sin(time * 3);
    
    if (outlineRef.current.material instanceof LineBasicMaterial) {
      outlineRef.current.material.opacity = pulseFactor;
    }
  });

  // Анимация hover эффекта
  useFrame((state) => {
    if (!outlineRef.current || !isObjectHovered || isObjectSelected) return;
    
    const time = state.clock.elapsedTime;
    const hoverFactor = 0.6 + 0.4 * Math.sin(time * 5);
    
    if (outlineRef.current.material instanceof LineBasicMaterial) {
      outlineRef.current.material.opacity = hoverFactor;
    }
  });

  // Не рендерим ничего если нет активного состояния
  if (!currentOutlineColor) {
    return null;
  }

  return (
    <group>
      {/* Outline эффект */}
      <lineSegments ref={outlineRef} />
      
      {/* Дополнительный glow эффект для выделенных объектов */}
      {isObjectSelected && (
        <mesh ref={glowRef} geometry={objectRef.current?.geometry}>
          <meshBasicMaterial
            color={selectionColor}
            transparent
            opacity={0.1}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

// Компонент-обертка для автоматического добавления визуальной обратной связи
interface InteractiveObjectProps {
  children: React.ReactNode;
  objectId: string;
  type?: 'furniture' | 'light';
  onSelect?: (objectId: string) => void;
  onHover?: (objectId: string | null) => void;
}

export function InteractiveObject({ 
  children, 
  objectId, 
  type = 'furniture',
  onSelect,
  onHover 
}: InteractiveObjectProps) {
  const meshRef = useRef<Mesh>(null);
  
  return (
    <group>
      {/* Оборачиваем children в group с userData */}
      <group 
        userData={{ 
          id: objectId, 
          type, 
          interactive: true 
        }}
      >
        {children}
      </group>
      
      {/* Визуальная обратная связь - пока отключена из-за проблем с геометрией */}
      {/* <VisualFeedback 
        objectRef={meshRef} 
        objectId={objectId} 
        type={type} 
      /> */}
    </group>
  );
}

// Хук для управления визуальными эффектами
export function useVisualFeedback(objectId: string) {
  const { selectedObjects, hoveredObject, isSelected } = useSelection();
  const visualSettings = useVisualSettings();
  
  const isObjectSelected = isSelected(objectId);
  const isObjectHovered = hoveredObject === objectId;
  
  return {
    isSelected: isObjectSelected,
    isHovered: isObjectHovered,
    shouldShowOutline: isObjectSelected || isObjectHovered,
    currentOutlineColor: isObjectSelected ? visualSettings.selectionColor : visualSettings.hoverColor,
    opacity: isObjectSelected ? 1.0 : 0.8,
    ...visualSettings
  };
}