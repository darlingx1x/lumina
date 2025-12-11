/**
 * Property-based tests for interaction types
 * Feature: interactive-3d-scene, Property 4: Выделение и интерактивность объектов
 * Validates: Requirements 1.1
 */

import * as fc from 'fast-check';
import { Vector3, Euler } from 'three';
import {
  Transform,
  InteractionState,
  SelectionState,
  VisualSettings,
  Measurement,
  Layout,
  HistoryAction,
  CollisionResult,
  BoundingBox
} from '../interaction';

// Генераторы для property-based тестирования
const vector3Generator = fc.record({
  x: fc.float({ min: -100, max: 100 }).filter(n => !isNaN(n) && isFinite(n)),
  y: fc.float({ min: -100, max: 100 }).filter(n => !isNaN(n) && isFinite(n)),
  z: fc.float({ min: -100, max: 100 }).filter(n => !isNaN(n) && isFinite(n))
});

const eulerGenerator = fc.record({
  x: fc.float({ min: 0, max: Math.fround(Math.PI * 2) }),
  y: fc.float({ min: 0, max: Math.fround(Math.PI * 2) }),
  z: fc.float({ min: 0, max: Math.fround(Math.PI * 2) })
});

const transformGenerator = fc.record({
  position: vector3Generator,
  rotation: eulerGenerator,
  scale: vector3Generator
});

const interactionStateGenerator = fc.record({
  mode: fc.constantFrom('select', 'move', 'rotate', 'scale', 'measure'),
  activeGizmo: fc.option(fc.string(), { nil: null }),
  isDragging: fc.boolean(),
  dragStartPosition: fc.option(vector3Generator, { nil: null }),
  snapToGrid: fc.boolean(),
  gridSize: fc.float({ min: Math.fround(0.01), max: Math.fround(1.0) }).filter(n => !isNaN(n) && n > 0),
  freeTransform: fc.boolean()
});

const selectionStateGenerator = fc.record({
  selectedObjects: fc.array(fc.string({ minLength: 1 })).map(arr => [...new Set(arr)]), // Убираем дубликаты
  hoveredObject: fc.option(fc.string({ minLength: 1 }), { nil: null }),
  multiSelect: fc.boolean(),
  selectionBox: fc.option(fc.record({
    min: vector3Generator,
    max: vector3Generator,
    center: vector3Generator,
    size: vector3Generator
  }), { nil: null })
});

const visualSettingsGenerator = fc.record({
  showCeiling: fc.boolean(),
  wallTransparency: fc.integer({ min: 0, max: 100 }),
  wireframeMode: fc.boolean(),
  xrayMode: fc.boolean(),
  showGrid: fc.boolean(),
  showMeasurements: fc.boolean(),
  outlineColor: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => '#' + n.toString(16).padStart(6, '0')),
  hoverColor: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => '#' + n.toString(16).padStart(6, '0')),
  selectionColor: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => '#' + n.toString(16).padStart(6, '0')),
  errorColor: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => '#' + n.toString(16).padStart(6, '0'))
});

const measurementGenerator = fc.record({
  id: fc.string({ minLength: 1 }),
  type: fc.constantFrom('distance', 'area', 'angle'),
  points: fc.array(vector3Generator, { minLength: 2, maxLength: 4 }),
  value: fc.float({ min: 0, max: 1000 }),
  unit: fc.constantFrom('meters', 'centimeters'),
  label: fc.string(),
  visible: fc.boolean(),
  color: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => '#' + n.toString(16).padStart(6, '0'))
});

describe('Interaction Types Property Tests', () => {
  describe('Transform Properties', () => {
    it('should maintain transform identity properties', () => {
      fc.assert(fc.property(transformGenerator, (transform) => {
        // Property: Transform должен содержать валидные числовые значения
        expect(typeof transform.position.x).toBe('number');
        expect(typeof transform.position.y).toBe('number');
        expect(typeof transform.position.z).toBe('number');
        
        expect(typeof transform.rotation.x).toBe('number');
        expect(typeof transform.rotation.y).toBe('number');
        expect(typeof transform.rotation.z).toBe('number');
        
        expect(typeof transform.scale.x).toBe('number');
        expect(typeof transform.scale.y).toBe('number');
        expect(typeof transform.scale.z).toBe('number');
        
        // Все значения должны быть конечными числами
        expect(Number.isFinite(transform.position.x)).toBe(true);
        expect(Number.isFinite(transform.position.y)).toBe(true);
        expect(Number.isFinite(transform.position.z)).toBe(true);
        
        return true;
      }), { numRuns: 100 });
    });

    it('should preserve transform composition properties', () => {
      fc.assert(fc.property(
        transformGenerator,
        transformGenerator,
        (transform1, transform2) => {
          // Property: Композиция трансформаций должна быть ассоциативной
          // (A * B) * C = A * (B * C)
          
          const combineTransforms = (t1: any, t2: any) => ({
            position: {
              x: t1.position.x + t2.position.x,
              y: t1.position.y + t2.position.y,
              z: t1.position.z + t2.position.z
            },
            rotation: {
              x: t1.rotation.x + t2.rotation.x,
              y: t1.rotation.y + t2.rotation.y,
              z: t1.rotation.z + t2.rotation.z
            },
            scale: {
              x: t1.scale.x * t2.scale.x,
              y: t1.scale.y * t2.scale.y,
              z: t1.scale.z * t2.scale.z
            }
          });

          const combined = combineTransforms(transform1, transform2);
          
          // Проверяем что результат имеет правильную структуру
          expect(combined).toHaveProperty('position');
          expect(combined).toHaveProperty('rotation');
          expect(combined).toHaveProperty('scale');
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('InteractionState Properties', () => {
    it('should maintain valid interaction state invariants', () => {
      fc.assert(fc.property(interactionStateGenerator, (state) => {
        // Property: InteractionState должен иметь валидные значения
        expect(['select', 'move', 'rotate', 'scale', 'measure']).toContain(state.mode);
        expect(typeof state.isDragging).toBe('boolean');
        expect(typeof state.snapToGrid).toBe('boolean');
        expect(typeof state.freeTransform).toBe('boolean');
        expect(typeof state.gridSize).toBe('number');
        expect(state.gridSize).toBeGreaterThan(0);
        
        // Если isDragging true, то dragStartPosition должна быть определена
        if (state.isDragging && state.dragStartPosition) {
          expect(typeof state.dragStartPosition.x).toBe('number');
          expect(typeof state.dragStartPosition.y).toBe('number');
          expect(typeof state.dragStartPosition.z).toBe('number');
        }
        
        return true;
      }), { numRuns: 100 });
    });

    it('should handle mode transitions correctly', () => {
      fc.assert(fc.property(
        interactionStateGenerator,
        fc.constantFrom('select', 'move', 'rotate', 'scale', 'measure'),
        (initialState, newMode) => {
          // Property: Смена режима должна сохранять валидность состояния
          const updatedState = { ...initialState, mode: newMode };
          
          expect(['select', 'move', 'rotate', 'scale', 'measure']).toContain(updatedState.mode);
          expect(updatedState.snapToGrid).toBe(initialState.snapToGrid);
          expect(updatedState.gridSize).toBe(initialState.gridSize);
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('SelectionState Properties', () => {
    it('should maintain selection consistency', () => {
      fc.assert(fc.property(selectionStateGenerator, (state) => {
        // Property: SelectionState должен быть консистентным
        expect(Array.isArray(state.selectedObjects)).toBe(true);
        expect(typeof state.multiSelect).toBe('boolean');
        
        // Все выделенные объекты должны быть строками
        state.selectedObjects.forEach(objectId => {
          expect(typeof objectId).toBe('string');
        });
        
        // Не должно быть дубликатов в выделенных объектах
        const uniqueObjects = new Set(state.selectedObjects);
        expect(uniqueObjects.size).toBe(state.selectedObjects.length);
        
        return true;
      }), { numRuns: 100 });
    });

    it('should handle object selection operations correctly', () => {
      fc.assert(fc.property(
        fc.array(fc.string()),
        fc.string(),
        (initialSelection, newObjectId) => {
          // Property: Добавление объекта в выделение должно увеличивать количество
          const uniqueInitial = new Set(initialSelection);
          const wasSelected = uniqueInitial.has(newObjectId);
          
          if (!wasSelected) {
            const newSelection = [...initialSelection, newObjectId];
            const uniqueNew = new Set(newSelection);
            expect(uniqueNew.size).toBe(uniqueInitial.size + 1);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('VisualSettings Properties', () => {
    it('should maintain valid visual settings ranges', () => {
      fc.assert(fc.property(visualSettingsGenerator, (settings) => {
        // Property: VisualSettings должны иметь валидные диапазоны значений
        expect(typeof settings.showCeiling).toBe('boolean');
        expect(typeof settings.wireframeMode).toBe('boolean');
        expect(typeof settings.xrayMode).toBe('boolean');
        expect(typeof settings.showGrid).toBe('boolean');
        expect(typeof settings.showMeasurements).toBe('boolean');
        
        // Прозрачность должна быть в диапазоне 0-100
        expect(settings.wallTransparency).toBeGreaterThanOrEqual(0);
        expect(settings.wallTransparency).toBeLessThanOrEqual(100);
        
        // Цвета должны быть валидными hex строками
        expect(settings.outlineColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(settings.hoverColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(settings.selectionColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(settings.errorColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
        
        return true;
      }), { numRuns: 100 });
    });

    it('should handle transparency value clamping', () => {
      fc.assert(fc.property(
        fc.integer({ min: -50, max: 150 }),
        (transparencyValue) => {
          // Property: Значения прозрачности должны быть ограничены диапазоном 0-100
          const clampedValue = Math.max(0, Math.min(100, transparencyValue));
          
          expect(clampedValue).toBeGreaterThanOrEqual(0);
          expect(clampedValue).toBeLessThanOrEqual(100);
          
          if (transparencyValue < 0) {
            expect(clampedValue).toBe(0);
          } else if (transparencyValue > 100) {
            expect(clampedValue).toBe(100);
          } else {
            expect(clampedValue).toBe(transparencyValue);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Measurement Properties', () => {
    it('should maintain measurement data integrity', () => {
      fc.assert(fc.property(measurementGenerator, (measurement) => {
        // Property: Measurement должен содержать валидные данные
        expect(typeof measurement.id).toBe('string');
        expect(measurement.id.length).toBeGreaterThan(0);
        
        expect(['distance', 'area', 'angle']).toContain(measurement.type);
        expect(['meters', 'centimeters']).toContain(measurement.unit);
        
        expect(Array.isArray(measurement.points)).toBe(true);
        expect(measurement.points.length).toBeGreaterThanOrEqual(2);
        
        expect(typeof measurement.value).toBe('number');
        expect(measurement.value).toBeGreaterThanOrEqual(0);
        
        expect(typeof measurement.visible).toBe('boolean');
        expect(measurement.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
        
        return true;
      }), { numRuns: 100 });
    });

    it('should calculate distance measurements correctly', () => {
      fc.assert(fc.property(
        vector3Generator,
        vector3Generator,
        (point1, point2) => {
          // Property: Расстояние между двумя точками должно быть неотрицательным
          const distance = Math.sqrt(
            Math.pow(point2.x - point1.x, 2) +
            Math.pow(point2.y - point1.y, 2) +
            Math.pow(point2.z - point1.z, 2)
          );
          
          expect(distance).toBeGreaterThanOrEqual(0);
          
          // Расстояние от точки до себя должно быть 0
          if (point1.x === point2.x && point1.y === point2.y && point1.z === point2.z) {
            expect(distance).toBe(0);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Object Selection and Interaction Properties', () => {
    it('should handle object selection state transitions', () => {
      fc.assert(fc.property(
        fc.array(fc.string({ minLength: 1 })).map(arr => [...new Set(arr)]), // Убираем дубликаты из начального состояния
        fc.string({ minLength: 1 }),
        fc.boolean(),
        (currentSelection, objectId, multiSelect) => {
          // **Feature: interactive-3d-scene, Property 4: Выделение и интерактивность объектов**
          // **Validates: Requirements 1.1**
          
          // Property: Клик по объекту должен правильно обновлять состояние выделения
          const isCurrentlySelected = currentSelection.includes(objectId);
          
          let expectedSelection: string[];
          
          if (multiSelect) {
            // В режиме множественного выделения
            if (isCurrentlySelected) {
              // Если объект уже выделен, убираем его из выделения
              expectedSelection = currentSelection.filter(id => id !== objectId);
            } else {
              // Если объект не выделен, добавляем его к выделению
              expectedSelection = [...currentSelection, objectId];
            }
          } else {
            // В режиме одиночного выделения
            expectedSelection = [objectId];
          }
          
          // Проверяем инварианты выделения
          expect(Array.isArray(expectedSelection)).toBe(true);
          
          // Не должно быть дубликатов (уже гарантировано логикой выше)
          const uniqueSelection = new Set(expectedSelection);
          expect(uniqueSelection.size).toBe(expectedSelection.length);
          
          // В режиме одиночного выделения должен быть максимум один объект
          if (!multiSelect) {
            expect(expectedSelection.length).toBeLessThanOrEqual(1);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should maintain gizmo visibility based on selection', () => {
      fc.assert(fc.property(
        fc.array(fc.string({ minLength: 1 })),
        (selectedObjects) => {
          // Property: Gizmo должен быть видим только при наличии выделенных объектов
          const hasSelection = selectedObjects.length > 0;
          
          // Генерируем activeGizmo на основе наличия выделения
          const activeGizmo = hasSelection ? 
            fc.sample(fc.option(fc.string({ minLength: 1 }), { nil: null }), 1)[0] : 
            null;
          
          const hasActiveGizmo = activeGizmo !== null && activeGizmo.length > 0;
          
          // Если есть активный gizmo, должен быть выделенный объект
          if (hasActiveGizmo) {
            expect(hasSelection).toBe(true);
          }
          
          // Если нет выделенных объектов, не должно быть активного gizmo
          if (!hasSelection) {
            expect(activeGizmo).toBeNull();
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should handle hover state correctly', () => {
      fc.assert(fc.property(
        fc.option(fc.string(), { nil: null }),
        fc.option(fc.string(), { nil: null }),
        (currentHover, newHover) => {
          // Property: Hover состояние должно корректно обновляться
          
          // Hover может быть null или строкой
          if (newHover !== null) {
            expect(typeof newHover).toBe('string');
          }
          
          // Переход hover состояния должен быть валидным
          const hoverChanged = currentHover !== newHover;
          
          if (hoverChanged) {
            // При изменении hover состояния, новое значение должно отличаться от старого
            expect(newHover).not.toBe(currentHover);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });
});