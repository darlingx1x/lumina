// Утилитарные функции для расчетов освещения

import { Vector3, LightSource, FurnitureItem, RoomConfig } from '../types';

/**
 * Математические утилиты
 */
export class MathUtils {
  /**
   * Конвертация градусов в радианы
   */
  static degToRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Конвертация радианов в градусы
   */
  static radToDeg(radians: number): number {
    return radians * (180 / Math.PI);
  }

  /**
   * Ограничение значения в диапазоне
   */
  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Линейная интерполяция
   */
  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  /**
   * Нормализация значения в диапазон 0-1
   */
  static normalize(value: number, min: number, max: number): number {
    return (value - min) / (max - min);
  }

  /**
   * Округление до указанного количества знаков после запятой
   */
  static roundTo(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}

/**
 * Векторные операции
 */
export class Vector3Utils {
  /**
   * Создание нулевого вектора
   */
  static zero(): Vector3 {
    return { x: 0, y: 0, z: 0 };
  }

  /**
   * Создание единичного вектора
   */
  static one(): Vector3 {
    return { x: 1, y: 1, z: 1 };
  }

  /**
   * Сложение векторов
   */
  static add(a: Vector3, b: Vector3): Vector3 {
    return {
      x: a.x + b.x,
      y: a.y + b.y,
      z: a.z + b.z
    };
  }

  /**
   * Вычитание векторов
   */
  static subtract(a: Vector3, b: Vector3): Vector3 {
    return {
      x: a.x - b.x,
      y: a.y - b.y,
      z: a.z - b.z
    };
  }

  /**
   * Умножение вектора на скаляр
   */
  static multiply(vector: Vector3, scalar: number): Vector3 {
    return {
      x: vector.x * scalar,
      y: vector.y * scalar,
      z: vector.z * scalar
    };
  }

  /**
   * Длина вектора
   */
  static length(vector: Vector3): number {
    return Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
  }

  /**
   * Нормализация вектора
   */
  static normalize(vector: Vector3): Vector3 {
    const length = Vector3Utils.length(vector);
    if (length === 0) return Vector3Utils.zero();
    
    return {
      x: vector.x / length,
      y: vector.y / length,
      z: vector.z / length
    };
  }

  /**
   * Скалярное произведение
   */
  static dot(a: Vector3, b: Vector3): number {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  /**
   * Векторное произведение
   */
  static cross(a: Vector3, b: Vector3): Vector3 {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  /**
   * Расстояние между двумя точками
   */
  static distance(a: Vector3, b: Vector3): number {
    return Vector3Utils.length(Vector3Utils.subtract(b, a));
  }

  /**
   * Угол между двумя векторами (в радианах)
   */
  static angle(a: Vector3, b: Vector3): number {
    const dotProduct = Vector3Utils.dot(Vector3Utils.normalize(a), Vector3Utils.normalize(b));
    return Math.acos(MathUtils.clamp(dotProduct, -1, 1));
  }
}

/**
 * Утилиты для работы с цветами
 */
export class ColorUtils {
  /**
   * Конвертация hex в RGB
   */
  static hexToRgb(hex: string): { r: number; g: number; b: number } {
    const cleanHex = hex.replace('#', '');
    return {
      r: parseInt(cleanHex.substr(0, 2), 16),
      g: parseInt(cleanHex.substr(2, 2), 16),
      b: parseInt(cleanHex.substr(4, 2), 16)
    };
  }

  /**
   * Конвертация RGB в hex
   */
  static rgbToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => {
      const hex = Math.round(MathUtils.clamp(n, 0, 255)).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  /**
   * Интерполяция между двумя цветами
   */
  static lerpColor(color1: string, color2: string, t: number): string {
    const rgb1 = ColorUtils.hexToRgb(color1);
    const rgb2 = ColorUtils.hexToRgb(color2);
    
    const r = MathUtils.lerp(rgb1.r, rgb2.r, t);
    const g = MathUtils.lerp(rgb1.g, rgb2.g, t);
    const b = MathUtils.lerp(rgb1.b, rgb2.b, t);
    
    return ColorUtils.rgbToHex(r, g, b);
  }

  /**
   * Получение цвета для тепловой карты на основе освещенности
   */
  static getHeatmapColor(illuminance: number): string {
    // Определяем диапазоны освещенности
    if (illuminance < 100) {
      // Низкая освещенность: от темно-синего к синему
      const t = illuminance / 100;
      return ColorUtils.lerpColor('#000080', '#0066ff', t);
    } else if (illuminance < 300) {
      // Недостаточная освещенность: от синего к зеленому
      const t = (illuminance - 100) / 200;
      return ColorUtils.lerpColor('#0066ff', '#00ff00', t);
    } else if (illuminance < 500) {
      // Оптимальная освещенность: зеленый
      return '#00ff00';
    } else if (illuminance < 750) {
      // Высокая освещенность: от зеленого к желтому
      const t = (illuminance - 500) / 250;
      return ColorUtils.lerpColor('#00ff00', '#ffff00', t);
    } else {
      // Избыточная освещенность: от желтого к красному
      const t = Math.min((illuminance - 750) / 500, 1);
      return ColorUtils.lerpColor('#ffff00', '#ff0000', t);
    }
  }

  /**
   * Получение категории освещенности
   */
  static getIlluminanceCategory(illuminance: number): 'low' | 'insufficient' | 'optimal' | 'high' | 'excessive' {
    if (illuminance < 100) return 'low';
    if (illuminance < 300) return 'insufficient';
    if (illuminance < 500) return 'optimal';
    if (illuminance < 750) return 'high';
    return 'excessive';
  }
}

/**
 * Утилиты для геометрических расчетов
 */
export class GeometryUtils {
  /**
   * Проверка пересечения луча с прямоугольником (для анализа теней)
   */
  static rayIntersectsBox(
    rayOrigin: Vector3,
    rayDirection: Vector3,
    boxMin: Vector3,
    boxMax: Vector3
  ): boolean {
    const invDir = {
      x: 1 / rayDirection.x,
      y: 1 / rayDirection.y,
      z: 1 / rayDirection.z
    };

    const t1 = (boxMin.x - rayOrigin.x) * invDir.x;
    const t2 = (boxMax.x - rayOrigin.x) * invDir.x;
    const t3 = (boxMin.y - rayOrigin.y) * invDir.y;
    const t4 = (boxMax.y - rayOrigin.y) * invDir.y;
    const t5 = (boxMin.z - rayOrigin.z) * invDir.z;
    const t6 = (boxMax.z - rayOrigin.z) * invDir.z;

    const tmin = Math.max(Math.max(Math.min(t1, t2), Math.min(t3, t4)), Math.min(t5, t6));
    const tmax = Math.min(Math.min(Math.max(t1, t2), Math.max(t3, t4)), Math.max(t5, t6));

    return tmax >= 0 && tmin <= tmax;
  }

  /**
   * Получение границ мебели в виде bounding box
   */
  static getFurnitureBounds(furniture: FurnitureItem): { min: Vector3; max: Vector3 } {
    const halfWidth = furniture.dimensions.width / 2;
    const halfDepth = furniture.dimensions.depth / 2;
    
    return {
      min: {
        x: furniture.position.x - halfWidth,
        y: furniture.position.y,
        z: furniture.position.z - halfDepth
      },
      max: {
        x: furniture.position.x + halfWidth,
        y: furniture.position.y + furniture.dimensions.height,
        z: furniture.position.z + halfDepth
      }
    };
  }

  /**
   * Проверка, находится ли точка внутри помещения
   */
  static isPointInRoom(point: Vector3, room: RoomConfig): boolean {
    return (
      point.x >= 0 && point.x <= room.dimensions.length &&
      point.y >= 0 && point.y <= room.dimensions.height &&
      point.z >= 0 && point.z <= room.dimensions.width
    );
  }

  /**
   * Получение случайной точки внутри помещения
   */
  static getRandomPointInRoom(room: RoomConfig, height?: number): Vector3 {
    return {
      x: Math.random() * room.dimensions.length,
      y: height ?? Math.random() * room.dimensions.height,
      z: Math.random() * room.dimensions.width
    };
  }

  /**
   * Расчет площади помещения
   */
  static getRoomArea(room: RoomConfig): number {
    return room.dimensions.length * room.dimensions.width;
  }

  /**
   * Расчет объема помещения
   */
  static getRoomVolume(room: RoomConfig): number {
    return room.dimensions.length * room.dimensions.width * room.dimensions.height;
  }
}

/**
 * Утилиты для валидации данных
 */
export class ValidationUtils {
  /**
   * Валидация размеров помещения
   */
  static validateRoomDimensions(dimensions: RoomConfig['dimensions']): string[] {
    const errors: string[] = [];
    
    if (dimensions.length <= 0 || dimensions.length > 50) {
      errors.push('Длина помещения должна быть от 0.1 до 50 метров');
    }
    
    if (dimensions.width <= 0 || dimensions.width > 50) {
      errors.push('Ширина помещения должна быть от 0.1 до 50 метров');
    }
    
    if (dimensions.height <= 0 || dimensions.height > 10) {
      errors.push('Высота помещения должна быть от 0.1 до 10 метров');
    }
    
    return errors;
  }

  /**
   * Валидация позиции источника света
   */
  static validateLightPosition(position: Vector3, room: RoomConfig): string[] {
    const errors: string[] = [];
    
    if (!GeometryUtils.isPointInRoom(position, room)) {
      errors.push('Источник света должен находиться внутри помещения');
    }
    
    return errors;
  }

  /**
   * Валидация параметров источника света
   */
  static validateLightSource(light: Partial<LightSource>): string[] {
    const errors: string[] = [];
    
    if (light.intensity !== undefined && (light.intensity < 0 || light.intensity > 50000)) {
      errors.push('Интенсивность света должна быть от 0 до 50000 люмен');
    }
    
    if (light.temperature !== undefined && (light.temperature < 1000 || light.temperature > 10000)) {
      errors.push('Цветовая температура должна быть от 1000K до 10000K');
    }
    
    if (light.power !== undefined && (light.power < 0 || light.power > 1000)) {
      errors.push('Мощность должна быть от 0 до 1000 Ватт');
    }
    
    return errors;
  }

  /**
   * Валидация hex цвета
   */
  static validateHexColor(color: string): boolean {
    return /^#[0-9A-F]{6}$/i.test(color);
  }
}