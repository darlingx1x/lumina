# Дизайн: Расширенный RGB контроль цвета стен

## Обзор

Данный дизайн описывает реализацию расширенного интерфейса для настройки цвета стен в Lumina Smart Planner. Система будет предоставлять точный RGB контроль, поддержку различных цветовых форматов, библиотеку материалов и персональные палитры цветов.

## Архитектура

### Компонентная структура

```
WallColorControl/
├── ColorPicker/
│   ├── RGBInputs.tsx          # RGB слайдеры и поля ввода
│   ├── HSLInputs.tsx          # HSL контролы
│   ├── HexInput.tsx           # HEX поле ввода
│   └── FormatSelector.tsx     # Переключатель форматов
├── MaterialLibrary/
│   ├── CategoryGrid.tsx       # Сетка категорий материалов
│   ├── MaterialGrid.tsx       # Сетка материалов в категории
│   ├── MaterialCard.tsx       # Карточка материала
│   └── SearchBar.tsx          # Поиск материалов
├── FavoriteColors/
│   ├── ColorPalette.tsx       # Палитра избранных цветов
│   ├── SaveColorModal.tsx     # Модал сохранения цвета
│   └── ColorSwatch.tsx        # Образец цвета
├── PreviewControls/
│   ├── LivePreview.tsx        # Живой предпросмотр
│   └── PreviewToggle.tsx      # Переключатель предпросмотра
└── WallColorPanel.tsx         # Главный компонент панели
```

### Интеграция с существующей системой

Компонент `WallColorPanel` заменит текущую секцию выбора цвета в `Sidebar.tsx` и будет интегрирован с:
- Store для управления состоянием цвета стен
- 3D сценой для предварительного просмотра
- Системой расчета LRV и освещения

## Компоненты и интерфейсы

### WallColorPanel

Главный компонент, объединяющий все функции выбора цвета:

```typescript
interface WallColorPanelProps {
  currentColor: string;
  onColorChange: (color: string) => void;
  onPreview?: (color: string) => void;
  onPreviewEnd?: () => void;
}

interface ColorState {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  format: 'rgb' | 'hsl' | 'hex';
}
```

### MaterialLibrary

Библиотека строительных материалов с реальными цветами:

```typescript
interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  color: string;
  lrv: number;
  description?: string;
  manufacturer?: string;
}

enum MaterialCategory {
  PAINT = 'paint',
  WALLPAPER = 'wallpaper',
  STONE = 'stone',
  WOOD = 'wood',
  METAL = 'metal',
  FABRIC = 'fabric'
}
```

### FavoriteColors

Система персональных палитр:

```typescript
interface FavoriteColor {
  id: string;
  name: string;
  color: string;
  lrv: number;
  createdAt: Date;
}

interface ColorPaletteState {
  favorites: FavoriteColor[];
  addFavorite: (color: FavoriteColor) => void;
  removeFavorite: (id: string) => void;
  updateFavorite: (id: string, updates: Partial<FavoriteColor>) => void;
}
```

## Модели данных

### Цветовые форматы

```typescript
// RGB модель (0-255)
interface RGBColor {
  r: number; // 0-255
  g: number; // 0-255  
  b: number; // 0-255
}

// HSL модель
interface HSLColor {
  h: number; // 0-360 (оттенок)
  s: number; // 0-100 (насыщенность %)
  l: number; // 0-100 (яркость %)
}

// Унифицированная модель цвета
interface UnifiedColor {
  hex: string;
  rgb: RGBColor;
  hsl: HSLColor;
  lrv: number;
}
```

### Валидация цветов

```typescript
interface ColorValidation {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

interface ColorValidator {
  validateRGB(rgb: RGBColor): ColorValidation;
  validateHSL(hsl: HSLColor): ColorValidation;
  validateHex(hex: string): ColorValidation;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

После анализа всех требований, выявлены следующие группы свойств:
- **Конверсия цветов**: Свойства 2, 5 можно объединить в одно свойство о корректной конверсии между форматами
- **Валидация**: Свойства 3, 6 можно объединить в одно свойство о валидации входных данных
- **Автоматические пересчеты**: Свойства 4, 7, 12 можно объединить в одно свойство о автоматическом обновлении зависимых значений
- **Управление избранным**: Свойства 8, 10 можно объединить в одно свойство о операциях с избранными цветами
- **Предпросмотр**: Свойства 11, 13, 14, 15 можно объединить в одно свойство о системе предпросмотра

Property 1: Цветовая конверсия между форматами
*For any* valid color value, converting between RGB, HSL, and HEX formats should preserve the visual appearance and be reversible
**Validates: Requirements 2.4, 2.5**

Property 2: Валидация цветовых входных данных  
*For any* color input in RGB, HSL, or HEX format, the system should correctly validate the input and show appropriate errors for invalid values
**Validates: Requirements 1.4, 2.5**

Property 3: Автоматическое обновление зависимых значений
*For any* color change, the system should automatically recalculate and update LRV coefficient and required lumens
**Validates: Requirements 1.3, 1.5, 5.5**

Property 4: Управление избранными цветами
*For any* favorite color operation (add, remove, apply), the system should correctly maintain the personal palette state
**Validates: Requirements 4.2, 4.4, 4.5**

Property 5: Система предпросмотра цветов
*For any* color preview interaction (hover, confirm, cancel), the system should correctly manage temporary and permanent color states
**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

Property 6: Применение материалов из библиотеки
*For any* material selection from the library, the system should correctly apply both color and LRV values to the walls
**Validates: Requirements 3.3**

Property 7: Поиск и фильтрация материалов
*For any* search query in the material library, the system should return only materials that match the search criteria
**Validates: Requirements 3.5**

## Обработка ошибок

### Валидация входных данных

```typescript
class ColorValidationError extends Error {
  constructor(
    public field: string,
    public value: any,
    public expectedRange: string
  ) {
    super(`Invalid ${field}: ${value}. Expected: ${expectedRange}`);
  }
}

// Валидаторы для каждого формата
const validateRGB = (r: number, g: number, b: number): ColorValidation => {
  const errors: string[] = [];
  
  if (r < 0 || r > 255) errors.push('Красный компонент должен быть от 0 до 255');
  if (g < 0 || g > 255) errors.push('Зеленый компонент должен быть от 0 до 255');
  if (b < 0 || b > 255) errors.push('Синий компонент должен быть от 0 до 255');
  
  return { isValid: errors.length === 0, errors };
};
```

### Обработка ошибок конверсии

```typescript
const safeColorConversion = (
  color: string, 
  fromFormat: ColorFormat, 
  toFormat: ColorFormat
): Result<UnifiedColor, ConversionError> => {
  try {
    return Ok(convertColor(color, fromFormat, toFormat));
  } catch (error) {
    return Err(new ConversionError(fromFormat, toFormat, error.message));
  }
};
```

## Стратегия тестирования

### Unit тестирование

**Цветовые конверсии:**
- Тестирование конверсии RGB ↔ HSL ↔ HEX
- Проверка граничных значений (0, 255 для RGB)
- Тестирование некорректных входных данных

**Валидация:**
- Тестирование валидаторов для каждого формата
- Проверка сообщений об ошибках
- Тестирование граничных случаев

**LRV расчеты:**
- Тестирование формулы расчета LRV из RGB
- Проверка соответствия стандартным значениям
- Тестирование крайних случаев (черный, белый)

### Property-based тестирование

Используется библиотека **fast-check** для JavaScript/TypeScript.

**Property 1: Цветовая конверсия**
```typescript
// **Feature: wall-color-rgb-control, Property 1: Цветовая конверсия между форматами**
fc.assert(fc.property(
  fc.integer(0, 255), fc.integer(0, 255), fc.integer(0, 255),
  (r, g, b) => {
    const rgb = { r, g, b };
    const hex = rgbToHex(rgb);
    const hsl = rgbToHsl(rgb);
    const backToRgb = hslToRgb(hsl);
    
    // Проверяем обратимость конверсии (с учетом округления)
    return Math.abs(backToRgb.r - r) <= 1 &&
           Math.abs(backToRgb.g - g) <= 1 &&
           Math.abs(backToRgb.b - b) <= 1;
  }
));
```

**Property 2: Валидация входных данных**
```typescript
// **Feature: wall-color-rgb-control, Property 2: Валидация цветовых входных данных**
fc.assert(fc.property(
  fc.oneof(
    fc.integer(-100, 400), // Невалидные RGB значения
    fc.string().filter(s => !/^#[0-9A-Fa-f]{6}$/.test(s)) // Невалидные HEX
  ),
  (invalidInput) => {
    const validation = validateColorInput(invalidInput);
    return !validation.isValid && validation.errors.length > 0;
  }
));
```

**Property 3: Автоматическое обновление**
```typescript
// **Feature: wall-color-rgb-control, Property 3: Автоматическое обновление зависимых значений**
fc.assert(fc.property(
  fc.integer(0, 255), fc.integer(0, 255), fc.integer(0, 255),
  (r, g, b) => {
    const initialState = { lrv: 0, requiredLumens: 0 };
    const newColor = { r, g, b };
    
    const updatedState = updateColorDependencies(newColor, initialState);
    
    // LRV должен быть пересчитан и находиться в валидном диапазоне
    return updatedState.lrv >= 0 && updatedState.lrv <= 100 &&
           updatedState.requiredLumens > 0;
  }
));
```

### Интеграционное тестирование

**Интеграция с 3D сценой:**
- Тестирование применения цвета к стенам в 3D
- Проверка предварительного просмотра
- Тестирование производительности при частых изменениях

**Интеграция с системой расчетов:**
- Тестирование пересчета освещения при изменении цвета
- Проверка обновления LRV в реальном времени
- Тестирование влияния на рекомендации ИИ

### Тестирование доступности

**Клавиатурная навигация:**
- Проверка доступности всех элементов через Tab
- Тестирование работы с Enter и Space
- Проверка логического порядка фокуса

**Screen reader поддержка:**
- Тестирование ARIA меток
- Проверка объявлений изменений
- Тестирование описаний цветов

**Цветовой контраст:**
- Автоматическая проверка контраста всех элементов
- Тестирование в режиме высокого контраста
- Проверка читаемости при различных цветах фона