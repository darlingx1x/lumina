// Тесты для системы рекомендаций освещения

import { 
  generateLightingRecommendations,
  generateTextualRecommendations,
  evaluateCurrentLighting
} from '../recommendations';
import { RoomType, FurnitureType, LightType } from '../../types';

describe('Система рекомендаций освещения', () => {
  const testRoom = {
    dimensions: { length: 5, width: 4, height: 2.7 },
    roomType: RoomType.OFFICE,
    wallColor: '#f5f5f5',
    wallLRV: 85,
    windows: []
  };

  const testFurniture = [
    {
      id: 'desk1',
      type: FurnitureType.DESK,
      position: { x: 2, y: 0, z: 1.5 },
      rotation: { x: 0, y: 0, z: 0 },
      dimensions: { width: 1.2, height: 0.75, depth: 0.6 },
      color: '#8B4513'
    }
  ];

  describe('generateLightingRecommendations', () => {
    test('должна генерировать рекомендации для офиса с рабочим столом', () => {
      const recommendations = generateLightingRecommendations(testRoom, testFurniture);
      
      expect(recommendations).toBeDefined();
      expect(recommendations.length).toBeGreaterThan(0);
      
      // Проверяем, что есть рекомендация с высоким приоритетом для рабочего стола
      const highPriorityRec = recommendations.find(rec => rec.priority === 'high');
      expect(highPriorityRec).toBeDefined();
      
      // Проверяем, что позиция находится в пределах комнаты
      recommendations.forEach(rec => {
        expect(rec.position.x).toBeGreaterThanOrEqual(0);
        expect(rec.position.x).toBeLessThanOrEqual(testRoom.dimensions.length);
        expect(rec.position.z).toBeGreaterThanOrEqual(0);
        expect(rec.position.z).toBeLessThanOrEqual(testRoom.dimensions.width);
      });
    });

    test('должна учитывать тип помещения при расчете интенсивности', () => {
      const officeRecommendations = generateLightingRecommendations(testRoom, testFurniture);
      
      const bedroomRoom = { ...testRoom, roomType: RoomType.BEDROOM };
      const bedroomFurniture = [
        {
          id: 'bed1',
          type: FurnitureType.SOFA, // Используем диван как кровать
          position: { x: 2, y: 0, z: 1.5 },
          rotation: { x: 0, y: 0, z: 0 },
          dimensions: { width: 2, height: 0.5, depth: 1.5 },
          color: '#8B4513'
        }
      ];
      const bedroomRecommendations = generateLightingRecommendations(bedroomRoom, bedroomFurniture);
      
      // Офис должен требовать больше света чем спальня
      const avgOfficeIntensity = officeRecommendations.reduce((sum, rec) => sum + rec.intensity, 0) / officeRecommendations.length;
      const avgBedroomIntensity = bedroomRecommendations.reduce((sum, rec) => sum + rec.intensity, 0) / bedroomRecommendations.length;
      
      expect(avgOfficeIntensity).toBeGreaterThanOrEqual(avgBedroomIntensity);
    });

    test('должна избегать конфликтов с мебелью', () => {
      const recommendations = generateLightingRecommendations(testRoom, testFurniture);
      
      recommendations.forEach(rec => {
        // Проверяем, что свет не размещается слишком близко к мебели
        testFurniture.forEach(furniture => {
          const distance = Math.sqrt(
            Math.pow(rec.position.x - furniture.position.x, 2) +
            Math.pow(rec.position.z - furniture.position.z, 2)
          );
          
          // Должно быть минимальное расстояние
          if (rec.position.y < furniture.dimensions.height + 0.5) {
            expect(distance).toBeGreaterThan(0.3);
          }
        });
      });
    });
  });

  describe('generateTextualRecommendations', () => {
    test('должна генерировать текстовые рекомендации', () => {
      const recommendations = generateTextualRecommendations(testRoom, testFurniture, []);
      
      expect(recommendations).toBeDefined();
      expect(recommendations.length).toBeGreaterThan(0);
      
      // Должна быть рекомендация о недостаточном освещении для пустой комнаты
      const insufficientLightRec = recommendations.find(rec => rec.id === 'insufficient_lighting');
      expect(insufficientLightRec).toBeDefined();
      expect(insufficientLightRec?.priority).toBe('high');
    });

    test('должна предлагать оптимальное размещение', () => {
      const recommendations = generateTextualRecommendations(testRoom, testFurniture, []);
      
      const placementRec = recommendations.find(rec => rec.type === 'placement');
      expect(placementRec).toBeDefined();
      expect(placementRec?.suggestedLights.length).toBeGreaterThan(0);
    });
  });

  describe('evaluateCurrentLighting', () => {
    test('должна оценивать пустую комнату как недостаточно освещенную', () => {
      const evaluation = evaluateCurrentLighting(testRoom, testFurniture, []);
      
      expect(evaluation.score).toBeLessThan(70);
      expect(evaluation.issues.length).toBeGreaterThan(0);
      expect(evaluation.quickFixes.length).toBeGreaterThan(0);
    });

    test('должна давать высокую оценку хорошо освещенной комнате', () => {
      const goodLights = [
        {
          id: 'light1',
          type: LightType.CEILING,
          position: { x: 2.5, y: 2.4, z: 2 },
          intensity: 5000, // Увеличиваем интенсивность для офиса
          temperature: 4000,
          color: '#ffffff',
          isActive: true,
          power: 50,
          efficiency: 100
        }
      ];

      const evaluation = evaluateCurrentLighting(testRoom, testFurniture, goodLights);
      
      // Проверяем, что оценка улучшилась по сравнению с пустой комнатой
      const emptyEvaluation = evaluateCurrentLighting(testRoom, testFurniture, []);
      expect(evaluation.score).toBeGreaterThan(emptyEvaluation.score);
      expect(evaluation.strengths.length).toBeGreaterThan(0);
    });

    test('должна выявлять проблемы с энергоэффективностью', () => {
      const inefficientLights = [
        {
          id: 'light1',
          type: LightType.CEILING,
          position: { x: 2.5, y: 2.4, z: 2 },
          intensity: 1000,
          temperature: 3000,
          color: '#ffffff',
          isActive: true,
          power: 100, // Очень неэффективная лампа
          efficiency: 10
        }
      ];

      const evaluation = evaluateCurrentLighting(testRoom, testFurniture, inefficientLights);
      
      const hasEfficiencyIssue = evaluation.issues.some(issue => 
        issue.includes('энергоэффективность')
      );
      expect(hasEfficiencyIssue).toBe(true);
      
      const hasLEDFix = evaluation.quickFixes.some(fix => 
        fix.includes('LED')
      );
      expect(hasLEDFix).toBe(true);
    });
  });

  describe('Интеграционные тесты', () => {
    test('полный цикл: генерация и применение рекомендаций', () => {
      // 1. Генерируем рекомендации для пустой комнаты
      const initialRecommendations = generateTextualRecommendations(testRoom, testFurniture, []);
      expect(initialRecommendations.length).toBeGreaterThan(0);
      
      // 2. Применяем первую рекомендацию (симулируем)
      const firstRec = initialRecommendations[0];
      const appliedLights = firstRec.suggestedLights.map((light, index) => ({
        id: `applied_${index}`,
        type: light.type || LightType.CEILING,
        position: light.position || { x: 2.5, y: 2.4, z: 2 },
        intensity: light.intensity || 1000,
        temperature: light.temperature || 3000,
        color: light.color || '#ffffff',
        isActive: light.isActive !== false,
        power: light.power || 12,
        efficiency: light.efficiency || 100,
        angle: light.angle
      }));
      
      // 3. Оцениваем результат
      const finalEvaluation = evaluateCurrentLighting(testRoom, testFurniture, appliedLights);
      
      // Оценка должна улучшиться
      const initialEvaluation = evaluateCurrentLighting(testRoom, testFurniture, []);
      expect(finalEvaluation.score).toBeGreaterThan(initialEvaluation.score);
    });
  });
});