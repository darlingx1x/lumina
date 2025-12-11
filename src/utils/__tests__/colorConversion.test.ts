/**
 * Тесты для утилит конверсии цветов
 */

import { 
  rgbToHex, 
  hexToRgb, 
  rgbToHsl, 
  hslToRgb, 
  calculateLRV,
  createUnifiedColorFromRgb,
  createUnifiedColorFromHex,
  colorsEqual
} from '../colorConversion';

describe('Color Conversion Utils', () => {
  describe('rgbToHex', () => {
    it('should convert RGB to HEX correctly', () => {
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
    });

    it('should handle edge cases', () => {
      expect(rgbToHex({ r: 245, g: 245, b: 245 })).toBe('#F5F5F5');
      expect(rgbToHex({ r: 128, g: 128, b: 128 })).toBe('#808080');
    });
  });

  describe('hexToRgb', () => {
    it('should convert HEX to RGB correctly', () => {
      const whiteResult = hexToRgb('#FFFFFF');
      expect(whiteResult.success).toBe(true);
      if (whiteResult.success) {
        expect(whiteResult.data).toEqual({ r: 255, g: 255, b: 255 });
      }

      const blackResult = hexToRgb('#000000');
      expect(blackResult.success).toBe(true);
      if (blackResult.success) {
        expect(blackResult.data).toEqual({ r: 0, g: 0, b: 0 });
      }
    });

    it('should handle invalid HEX values', () => {
      expect(hexToRgb('invalid').success).toBe(false);
      expect(hexToRgb('#GGG').success).toBe(false);
      expect(hexToRgb('#12345').success).toBe(false);
    });
  });

  describe('RGB to HSL conversion', () => {
    it('should convert white correctly', () => {
      const hsl = rgbToHsl({ r: 255, g: 255, b: 255 });
      expect(hsl.s).toBe(0);
      expect(hsl.l).toBe(100);
    });

    it('should convert black correctly', () => {
      const hsl = rgbToHsl({ r: 0, g: 0, b: 0 });
      expect(hsl.s).toBe(0);
      expect(hsl.l).toBe(0);
    });

    it('should convert red correctly', () => {
      const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });
  });

  describe('HSL to RGB conversion', () => {
    it('should convert back to original RGB', () => {
      const originalRgb = { r: 128, g: 64, b: 192 };
      const hsl = rgbToHsl(originalRgb);
      const convertedRgb = hslToRgb(hsl);
      
      // Допускаем погрешность в 1 единицу из-за округления
      expect(Math.abs(convertedRgb.r - originalRgb.r)).toBeLessThanOrEqual(1);
      expect(Math.abs(convertedRgb.g - originalRgb.g)).toBeLessThanOrEqual(1);
      expect(Math.abs(convertedRgb.b - originalRgb.b)).toBeLessThanOrEqual(1);
    });
  });

  describe('calculateLRV', () => {
    it('should calculate LRV for standard colors', () => {
      // Белый должен иметь высокий LRV
      expect(calculateLRV({ r: 255, g: 255, b: 255 })).toBeGreaterThan(80);
      
      // Черный должен иметь низкий LRV
      expect(calculateLRV({ r: 0, g: 0, b: 0 })).toBe(0);
      
      // Серый должен иметь средний LRV
      const grayLRV = calculateLRV({ r: 128, g: 128, b: 128 });
      expect(grayLRV).toBeGreaterThan(10);
      expect(grayLRV).toBeLessThan(40);
    });
  });

  describe('createUnifiedColorFromRgb', () => {
    it('should create complete color object', () => {
      const rgb = { r: 245, g: 245, b: 245 };
      const unified = createUnifiedColorFromRgb(rgb);
      
      expect(unified.rgb).toEqual(rgb);
      expect(unified.hex).toBe('#F5F5F5');
      expect(unified.lrv).toBeGreaterThan(70);
      expect(unified.hsl.s).toBe(0); // Серый цвет
    });
  });

  describe('createUnifiedColorFromHex', () => {
    it('should create complete color object from valid HEX', () => {
      const result = createUnifiedColorFromHex('#F5F5F5');
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.hex).toBe('#F5F5F5');
        expect(result.data.rgb).toEqual({ r: 245, g: 245, b: 245 });
        expect(result.data.lrv).toBeGreaterThan(70);
      }
    });

    it('should handle invalid HEX', () => {
      const result = createUnifiedColorFromHex('invalid');
      expect(result.success).toBe(false);
    });
  });

  describe('colorsEqual', () => {
    it('should detect equal colors', () => {
      const color1 = createUnifiedColorFromRgb({ r: 255, g: 255, b: 255 });
      const color2 = createUnifiedColorFromRgb({ r: 255, g: 255, b: 255 });
      
      expect(colorsEqual(color1, color2)).toBe(true);
    });

    it('should detect different colors', () => {
      const color1 = createUnifiedColorFromRgb({ r: 255, g: 255, b: 255 });
      const color2 = createUnifiedColorFromRgb({ r: 0, g: 0, b: 0 });
      
      expect(colorsEqual(color1, color2)).toBe(false);
    });

    it('should handle tolerance', () => {
      const color1 = createUnifiedColorFromRgb({ r: 255, g: 255, b: 255 });
      const color2 = createUnifiedColorFromRgb({ r: 254, g: 255, b: 255 });
      
      expect(colorsEqual(color1, color2, 1)).toBe(true);
      expect(colorsEqual(color1, color2, 0)).toBe(false);
    });
  });
});