/**
 * База данных строительных материалов с реальными цветами и LRV
 */

import { Material, MaterialCategory } from '../types/color';

export const MATERIALS_DATABASE: Material[] = [
  // КРАСКИ
  {
    id: 'paint-white-dove',
    name: 'White Dove',
    category: MaterialCategory.PAINT,
    color: '#F7F7F2',
    lrv: 85.38,
    description: 'Теплый белый с легким кремовым оттенком',
    manufacturer: 'Benjamin Moore',
    tags: ['белый', 'теплый', 'классический']
  },
  {
    id: 'paint-cloud-white',
    name: 'Cloud White',
    category: MaterialCategory.PAINT,
    color: '#F7F4F2',
    lrv: 81.12,
    description: 'Мягкий белый с серыми полутонами',
    manufacturer: 'Benjamin Moore',
    tags: ['белый', 'нейтральный', 'современный']
  },
  {
    id: 'paint-agreeable-gray',
    name: 'Agreeable Gray',
    category: MaterialCategory.PAINT,
    color: '#D4CFC0',
    lrv: 60,
    description: 'Популярный теплый серый',
    manufacturer: 'Sherwin Williams',
    tags: ['серый', 'теплый', 'популярный']
  },
  {
    id: 'paint-accessible-beige',
    name: 'Accessible Beige',
    category: MaterialCategory.PAINT,
    color: '#D6C8B5',
    lrv: 58,
    description: 'Нейтральный бежевый для любых интерьеров',
    manufacturer: 'Sherwin Williams',
    tags: ['бежевый', 'нейтральный', 'универсальный']
  },
  {
    id: 'paint-naval',
    name: 'Naval',
    category: MaterialCategory.PAINT,
    color: '#1F2937',
    lrv: 4,
    description: 'Глубокий темно-синий',
    manufacturer: 'Sherwin Williams',
    tags: ['синий', 'темный', 'драматичный']
  },
  {
    id: 'paint-tricorn-black',
    name: 'Tricorn Black',
    category: MaterialCategory.PAINT,
    color: '#2C2C2C',
    lrv: 3,
    description: 'Насыщенный черный с теплыми полутонами',
    manufacturer: 'Sherwin Williams',
    tags: ['черный', 'драматичный', 'современный']
  },

  // ОБОИ
  {
    id: 'wallpaper-linen-white',
    name: 'Linen Texture White',
    category: MaterialCategory.WALLPAPER,
    color: '#FAF8F5',
    lrv: 82,
    description: 'Текстурные обои под лен, белый цвет',
    manufacturer: 'Sanderson',
    tags: ['белый', 'текстура', 'лен']
  },
  {
    id: 'wallpaper-grasscloth-natural',
    name: 'Natural Grasscloth',
    category: MaterialCategory.WALLPAPER,
    color: '#E8DCC0',
    lrv: 65,
    description: 'Натуральные обои из травяного полотна',
    manufacturer: 'Phillip Jeffries',
    tags: ['натуральный', 'текстура', 'эко']
  },
  {
    id: 'wallpaper-silk-pearl',
    name: 'Silk Pearl',
    category: MaterialCategory.WALLPAPER,
    color: '#F5F2E8',
    lrv: 78,
    description: 'Шелковые обои с перламутровым блеском',
    manufacturer: 'de Gournay',
    tags: ['шелк', 'перламутр', 'роскошь']
  },

  // КАМЕНЬ
  {
    id: 'stone-carrara-marble',
    name: 'Carrara Marble',
    category: MaterialCategory.STONE,
    color: '#F8F8FF',
    lrv: 84,
    description: 'Классический каррарский мрамор',
    manufacturer: 'Natural Stone',
    tags: ['мрамор', 'белый', 'классический']
  },
  {
    id: 'stone-travertine-beige',
    name: 'Beige Travertine',
    category: MaterialCategory.STONE,
    color: '#E6D7C3',
    lrv: 62,
    description: 'Бежевый травертин с натуральной текстурой',
    manufacturer: 'Natural Stone',
    tags: ['травертин', 'бежевый', 'натуральный']
  },
  {
    id: 'stone-slate-gray',
    name: 'Welsh Slate Gray',
    category: MaterialCategory.STONE,
    color: '#708090',
    lrv: 18,
    description: 'Валлийский сланец серого цвета',
    manufacturer: 'Natural Stone',
    tags: ['сланец', 'серый', 'натуральный']
  },

  // ДЕРЕВО
  {
    id: 'wood-oak-natural',
    name: 'Natural Oak',
    category: MaterialCategory.WOOD,
    color: '#DEB887',
    lrv: 42,
    description: 'Натуральный дуб без тонировки',
    manufacturer: 'Hardwood Flooring',
    tags: ['дуб', 'натуральный', 'классический']
  },
  {
    id: 'wood-walnut-dark',
    name: 'Dark Walnut',
    category: MaterialCategory.WOOD,
    color: '#5D4037',
    lrv: 12,
    description: 'Темный орех с выраженной текстурой',
    manufacturer: 'Hardwood Flooring',
    tags: ['орех', 'темный', 'текстура']
  },
  {
    id: 'wood-pine-bleached',
    name: 'Bleached Pine',
    category: MaterialCategory.WOOD,
    color: '#F5DEB3',
    lrv: 68,
    description: 'Отбеленная сосна скандинавского стиля',
    manufacturer: 'Scandinavian Wood',
    tags: ['сосна', 'светлый', 'скандинавский']
  },

  // МЕТАЛЛ
  {
    id: 'metal-stainless-steel',
    name: 'Brushed Stainless Steel',
    category: MaterialCategory.METAL,
    color: '#C0C0C0',
    lrv: 56,
    description: 'Матовая нержавеющая сталь',
    manufacturer: 'Metal Finishes',
    tags: ['сталь', 'матовый', 'современный']
  },
  {
    id: 'metal-copper-patina',
    name: 'Copper Patina',
    category: MaterialCategory.METAL,
    color: '#87CEEB',
    lrv: 41,
    description: 'Медь с патиной',
    manufacturer: 'Metal Finishes',
    tags: ['медь', 'патина', 'винтаж']
  },
  {
    id: 'metal-brass-antique',
    name: 'Antique Brass',
    category: MaterialCategory.METAL,
    color: '#CD7F32',
    lrv: 28,
    description: 'Античная латунь с потемнением',
    manufacturer: 'Metal Finishes',
    tags: ['латунь', 'античный', 'классический']
  },

  // ТКАНЬ
  {
    id: 'fabric-linen-natural',
    name: 'Natural Linen',
    category: MaterialCategory.FABRIC,
    color: '#FAF0E6',
    lrv: 79,
    description: 'Натуральный лен неотбеленный',
    manufacturer: 'Fabric House',
    tags: ['лен', 'натуральный', 'эко']
  },
  {
    id: 'fabric-velvet-navy',
    name: 'Navy Velvet',
    category: MaterialCategory.FABRIC,
    color: '#191970',
    lrv: 6,
    description: 'Темно-синий бархат',
    manufacturer: 'Luxury Fabrics',
    tags: ['бархат', 'синий', 'роскошь']
  },

  // КЕРАМИКА
  {
    id: 'ceramic-subway-white',
    name: 'White Subway Tile',
    category: MaterialCategory.CERAMIC,
    color: '#FFFAFA',
    lrv: 88,
    description: 'Классическая белая плитка кабанчик',
    manufacturer: 'Ceramic Works',
    tags: ['плитка', 'белый', 'классический']
  },
  {
    id: 'ceramic-terracotta',
    name: 'Terracotta',
    category: MaterialCategory.CERAMIC,
    color: '#E2725B',
    lrv: 25,
    description: 'Натуральная терракота',
    manufacturer: 'Artisan Ceramics',
    tags: ['терракота', 'натуральный', 'теплый']
  },

  // БЕТОН
  {
    id: 'concrete-polished-gray',
    name: 'Polished Concrete Gray',
    category: MaterialCategory.CONCRETE,
    color: '#A9A9A9',
    lrv: 30,
    description: 'Полированный серый бетон',
    manufacturer: 'Industrial Finishes',
    tags: ['бетон', 'серый', 'индустриальный']
  },
  {
    id: 'concrete-white-cement',
    name: 'White Cement',
    category: MaterialCategory.CONCRETE,
    color: '#F5F5F5',
    lrv: 77,
    description: 'Белый цемент с гладкой текстурой',
    manufacturer: 'Modern Concrete',
    tags: ['цемент', 'белый', 'современный']
  }
];

// Группировка материалов по категориям
export const MATERIALS_BY_CATEGORY = MATERIALS_DATABASE.reduce((acc, material) => {
  if (!acc[material.category]) {
    acc[material.category] = [];
  }
  acc[material.category].push(material);
  return acc;
}, {} as Record<MaterialCategory, Material[]>);

// Популярные материалы
export const POPULAR_MATERIALS = MATERIALS_DATABASE.filter(material => 
  ['paint-white-dove', 'paint-agreeable-gray', 'stone-carrara-marble', 'wood-oak-natural'].includes(material.id)
);

// Функция поиска материалов
export const searchMaterials = (query: string): Material[] => {
  const lowercaseQuery = query.toLowerCase();
  
  return MATERIALS_DATABASE.filter(material => 
    material.name.toLowerCase().includes(lowercaseQuery) ||
    material.description?.toLowerCase().includes(lowercaseQuery) ||
    material.manufacturer?.toLowerCase().includes(lowercaseQuery) ||
    material.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  );
};

// Функция получения материалов по категории
export const getMaterialsByCategory = (category: MaterialCategory): Material[] => {
  return MATERIALS_BY_CATEGORY[category] || [];
};

// Функция получения материала по ID
export const getMaterialById = (id: string): Material | undefined => {
  return MATERIALS_DATABASE.find(material => material.id === id);
};