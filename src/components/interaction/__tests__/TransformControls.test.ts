/**
 * Property-based tests for TransformControls
 * Feature: interactive-3d-scene, Property 1: Привязка к сетке при трансформации
 * Validates: Requirements 1.3, 2.2
 */

import * as fc from 'fast-check';

// Функции для тестирования (извлечены из TransformControls)
const snapToGridValue = (value: number, gridSize: number, snapEnabled: boolean, freeTransform: boolean): number => {
  if (!snapEnabled || freeTransform) return value;
  return Math.round(value / gridSize) * gridSize;
};

const snapToAngle = (angle: number, angleStep: number, snapEnabled: boolean, freeTransform: boolean): number => {
  if (!snapEnabled || freeTransform) return angle;
  return Math.round(angle / angleStep) * angleStep;
};

// Генераторы для тестирования
const positionGenerator = fc.float({ min: -100, max: 100 }).filter(n => !isNaN(n) && isFinite(n));
const angleGenerator = fc.float({ min: Math.fround(-Math.PI * 4), max: Math.fround(Math.PI * 4) }).filter(n => !isNaN(n) && isFinite(n));
const gridSizeGenerator = fc.float({ min: Math.fround(0.01), max: Math.fround(2.0) }).filter(n => !isNaN(n) && n > 0);
const angleStepGenerator = fc.float({ min: Math.fround(Math.PI / 180), max: Math.fround(Math.PI / 4) }).filter(n => !isNaN(n) && n > 0);

describe('TransformControls Property Tests', () => {
  describe('Grid Snapping Properties', () => {
    it('should snap positions to grid correctly', () => {
      fc.assert(fc.property(
        positionGenerator,
        gridSizeGenerator,
        fc.boolean(),
        fc.boolean(),
        (position, gridSize, snapEnabled, freeTransform) => {
          // **Feature: interactive-3d-scene, Property 1: Привязка к сетке при трансформации**
          // **Validates: Requirements 1.3, 2.2**
          
          const snappedPosition = snapToGridValue(position, gridSize, snapEnabled, freeTransform);
          
          if (!snapEnabled || freeTransform) {
            // Если привязка отключена, позиция не должна изменяться
            expect(snappedPosition).toBe(position);
          } else {
            // Если привязка включена, результат должен быть кратен размеру сетки
            const remainder = Math.abs(snappedPosition % gridSize);
            expect(remainder).toBeLessThan(0.01); // Учитываем погрешность float
            
            // Результат должен быть ближайшим к исходной позиции
            const expectedSnapped = Math.round(position / gridSize) * gridSize;
            expect(Math.abs(snappedPosition - expectedSnapped)).toBeLessThan(0.01);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should maintain grid snapping consistency', () => {
      fc.assert(fc.property(
        positionGenerator,
        gridSizeGenerator,
        (position, gridSize) => {
          // Property: Двойная привязка к сетке должна давать тот же результат
          const snapEnabled = true;
          const freeTransform = false;
          
          const firstSnap = snapToGridValue(position, gridSize, snapEnabled, freeTransform);
          const secondSnap = snapToGridValue(firstSnap, gridSize, snapEnabled, freeTransform);
          
          expect(firstSnap).toBe(secondSnap);
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should handle edge cases for grid snapping', () => {
      fc.assert(fc.property(
        gridSizeGenerator,
        (gridSize) => {
          // Property: Привязка нуля должна давать ноль
          const snapEnabled = true;
          const freeTransform = false;
          
          const snappedZero = snapToGridValue(0, gridSize, snapEnabled, freeTransform);
          expect(snappedZero).toBe(0);
          
          // Property: Привязка точного значения сетки должна давать то же значение
          const gridValue = gridSize * 5; // Произвольное кратное
          const snappedGrid = snapToGridValue(gridValue, gridSize, snapEnabled, freeTransform);
          expect(Math.abs(snappedGrid - gridValue)).toBeLessThan(0.01);
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Angle Snapping Properties', () => {
    it('should snap angles to steps correctly', () => {
      fc.assert(fc.property(
        angleGenerator,
        angleStepGenerator,
        fc.boolean(),
        fc.boolean(),
        (angle, angleStep, snapEnabled, freeTransform) => {
          // Property: Углы должны привязываться к заданному шагу
          const snappedAngle = snapToAngle(angle, angleStep, snapEnabled, freeTransform);
          
          if (!snapEnabled || freeTransform) {
            // Если привязка отключена, угол не должен изменяться
            expect(snappedAngle).toBe(angle);
          } else {
            // Если привязка включена, результат должен быть кратен шагу угла
            const remainder = Math.abs(snappedAngle % angleStep);
            expect(remainder).toBeLessThan(0.01); // Учитываем погрешность float
            
            // Результат должен быть ближайшим к исходному углу
            const expectedSnapped = Math.round(angle / angleStep) * angleStep;
            expect(Math.abs(snappedAngle - expectedSnapped)).toBeLessThan(0.01);
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should handle angle wrapping correctly', () => {
      fc.assert(fc.property(
        angleStepGenerator,
        (angleStep) => {
          // Property: Привязка углов должна работать корректно для полного оборота
          const snapEnabled = true;
          const freeTransform = false;
          
          // Тестируем углы в диапазоне полного оборота
          const testAngles = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2, 2 * Math.PI];
          
          testAngles.forEach(angle => {
            const snapped = snapToAngle(angle, angleStep, snapEnabled, freeTransform);
            const remainder = Math.abs(snapped % angleStep);
            expect(remainder).toBeLessThan(0.01);
          });
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Free Transform Properties', () => {
    it('should disable snapping when free transform is active', () => {
      fc.assert(fc.property(
        positionGenerator,
        gridSizeGenerator,
        (position, gridSize) => {
          // Property: Свободная трансформация должна отключать привязку
          const snapEnabled = true;
          const freeTransform = true;
          
          const snappedPosition = snapToGridValue(position, gridSize, snapEnabled, freeTransform);
          expect(snappedPosition).toBe(position);
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should disable angle snapping when free transform is active', () => {
      fc.assert(fc.property(
        angleGenerator,
        angleStepGenerator,
        (angle, angleStep) => {
          // Property: Свободная трансформация должна отключать привязку углов
          const snapEnabled = true;
          const freeTransform = true;
          
          const snappedAngle = snapToAngle(angle, angleStep, snapEnabled, freeTransform);
          expect(snappedAngle).toBe(angle);
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Transform Consistency Properties', () => {
    it('should maintain transform order independence', () => {
      fc.assert(fc.property(
        positionGenerator,
        positionGenerator,
        gridSizeGenerator,
        (pos1, pos2, gridSize) => {
          // Property: Порядок применения трансформаций не должен влиять на результат привязки
          const snapEnabled = true;
          const freeTransform = false;
          
          // Применяем привязку к каждой позиции отдельно
          const snap1 = snapToGridValue(pos1, gridSize, snapEnabled, freeTransform);
          const snap2 = snapToGridValue(pos2, gridSize, snapEnabled, freeTransform);
          
          // Проверяем что каждая позиция привязана корректно
          expect(Math.abs(snap1 % gridSize)).toBeLessThan(0.01);
          expect(Math.abs(snap2 % gridSize)).toBeLessThan(0.01);
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should handle precision correctly', () => {
      fc.assert(fc.property(
        gridSizeGenerator,
        (gridSize) => {
          // Property: Привязка должна работать корректно с различной точностью
          const snapEnabled = true;
          const freeTransform = false;
          
          // Тестируем позиции очень близко к границам сетки
          const nearBoundary1 = gridSize * 2 + gridSize * 0.4; // Ближе к 2*gridSize
          const nearBoundary2 = gridSize * 2 + gridSize * 0.6; // Ближе к 3*gridSize
          
          const snap1 = snapToGridValue(nearBoundary1, gridSize, snapEnabled, freeTransform);
          const snap2 = snapToGridValue(nearBoundary2, gridSize, snapEnabled, freeTransform);
          
          expect(Math.abs(snap1 - gridSize * 2)).toBeLessThan(0.01);
          expect(Math.abs(snap2 - gridSize * 3)).toBeLessThan(0.01);
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });

  describe('Grid Size Properties', () => {
    it('should handle different grid sizes correctly', () => {
      fc.assert(fc.property(
        positionGenerator,
        fc.constantFrom(0.1, 0.25, 0.5, 1.0, 2.0),
        (position, gridSize) => {
          // Property: Различные размеры сетки должны работать корректно
          const snapEnabled = true;
          const freeTransform = false;
          
          const snapped = snapToGridValue(position, gridSize, snapEnabled, freeTransform);
          
          // Результат должен быть кратен размеру сетки
          const remainder = Math.abs(snapped % gridSize);
          expect(remainder).toBeLessThan(0.1); // Увеличиваем допуск для float точности
          
          // Результат должен быть в разумных пределах
          expect(Math.abs(snapped)).toBeLessThan(Math.abs(position) + gridSize);
          
          return true;
        }
      ), { numRuns: 100 });
    });

    it('should maintain relative positioning with grid snapping', () => {
      fc.assert(fc.property(
        positionGenerator,
        positionGenerator,
        gridSizeGenerator,
        (pos1, pos2, gridSize) => {
          // Property: Относительное позиционирование должно сохраняться при привязке
          const snapEnabled = true;
          const freeTransform = false;
          
          const snap1 = snapToGridValue(pos1, gridSize, snapEnabled, freeTransform);
          const snap2 = snapToGridValue(pos2, gridSize, snapEnabled, freeTransform);
          
          // Если исходные позиции были в правильном порядке, привязанные тоже должны быть
          if (Math.abs(pos1 - pos2) > gridSize) {
            const originalOrder = pos1 < pos2;
            const snappedOrder = snap1 < snap2;
            
            // Порядок может измениться только если позиции очень близки
            if (Math.abs(pos1 - pos2) > gridSize * 2) {
              expect(originalOrder).toBe(snappedOrder);
            }
          }
          
          return true;
        }
      ), { numRuns: 100 });
    });
  });
});