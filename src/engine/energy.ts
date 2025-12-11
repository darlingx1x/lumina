// Калькулятор энергоэффективности и экономического анализа

import { 
  LightSource, 
  EnergyAnalysis, 
  LightingRecommendation,
  ENERGY_CONSTANTS,
  LAMP_EFFICIENCY
} from '../types';
import { EnergyCalculation } from '../types/calculations';

/**
 * Расчет энергопотребления для источника света
 */
export function calculateEnergyConsumption(
  lightSource: LightSource,
  dailyUsageHours: number = ENERGY_CONSTANTS.DAILY_USAGE_HOURS,
  electricityRate: number = ENERGY_CONSTANTS.ELECTRICITY_RATE
): EnergyCalculation {
  // Конвертируем мощность из Ватт в кВт
  const powerKW = lightSource.power / 1000;
  
  // Дневное потребление
  const dailyConsumption = powerKW * dailyUsageHours;
  const dailyCost = dailyConsumption * electricityRate;
  
  // Месячное потребление
  const monthlyConsumption = dailyConsumption * 30;
  const monthlyCost = dailyCost * 30;
  
  // Годовое потребление
  const annualConsumption = dailyConsumption * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  const annualCost = dailyCost * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  
  // CO2 выбросы
  const co2Emissions = annualConsumption * ENERGY_CONSTANTS.CO2_PER_KWH;
  
  return {
    lightSource,
    dailyUsageHours,
    electricityRate,
    calculations: {
      dailyConsumption,
      dailyCost,
      monthlyConsumption,
      monthlyCost,
      annualConsumption,
      annualCost,
      co2Emissions
    }
  };
}

/**
 * Расчет экономии при замене на LED
 * Формула: (СтараяМощность - НоваяLEDМощность) × 4 часа/день × $0.15/кВт·ч × 365 дней
 */
export function calculateLEDSavings(
  oldPower: number, // Ватт
  newLEDPower: number, // Ватт
  dailyUsageHours: number = ENERGY_CONSTANTS.DAILY_USAGE_HOURS,
  electricityRate: number = ENERGY_CONSTANTS.ELECTRICITY_RATE,
  ledCost: number = 25 // Стоимость LED лампы в долларах
): {
  powerSavings: number; // Ватт
  dailySavings: number; // $
  annualSavings: number; // $
  co2Reduction: number; // кг CO2 в год
  paybackPeriod: number; // месяцы
  roi: number; // Return on Investment в %
} {
  const powerSavings = oldPower - newLEDPower;
  
  // Экономия в день
  const dailyEnergySavings = (powerSavings / 1000) * dailyUsageHours; // кВт·ч
  const dailySavings = dailyEnergySavings * electricityRate;
  
  // Экономия в год
  const annualSavings = dailySavings * ENERGY_CONSTANTS.DAYS_PER_YEAR;
  
  // Сокращение CO2
  const co2Reduction = dailyEnergySavings * ENERGY_CONSTANTS.DAYS_PER_YEAR * ENERGY_CONSTANTS.CO2_PER_KWH;
  
  // Срок окупаемости
  const paybackPeriod = annualSavings > 0 ? (ledCost / annualSavings) * 12 : Infinity;
  
  // ROI (Return on Investment)
  const roi = annualSavings > 0 ? ((annualSavings - ledCost) / ledCost) * 100 : -100;
  
  return {
    powerSavings,
    dailySavings,
    annualSavings,
    co2Reduction,
    paybackPeriod: Math.round(paybackPeriod * 10) / 10, // Округляем до 1 знака
    roi: Math.round(roi * 10) / 10
  };
}

/**
 * Предложение LED альтернатив для существующих ламп
 */
export function suggestLEDAlternatives(lights: LightSource[]): Array<{
  originalLight: LightSource;
  ledReplacement: Partial<LightSource>;
  upfrontCost: number;
  monthlySavings: number;
  annualSavings: number;
  paybackPeriod: number;
  co2Reduction: number;
  recommendation: string;
}> {
  const alternatives: Array<{
    originalLight: LightSource;
    ledReplacement: Partial<LightSource>;
    upfrontCost: number;
    monthlySavings: number;
    annualSavings: number;
    paybackPeriod: number;
    co2Reduction: number;
    recommendation: string;
  }> = [];
  
  for (const light of lights) {
    // Пропускаем уже LED лампы (эффективность > 80 лм/Вт)
    if (light.efficiency > 80) continue;
    
    // Определяем подходящую LED замену
    const ledReplacement = findLEDReplacement(light);
    const ledCost = estimateLEDCost(ledReplacement.power || 10);
    
    // Рассчитываем экономию
    const savings = calculateLEDSavings(
      light.power,
      ledReplacement.power || 10,
      ENERGY_CONSTANTS.DAILY_USAGE_HOURS,
      ENERGY_CONSTANTS.ELECTRICITY_RATE,
      ledCost
    );
    
    // Генерируем рекомендацию
    let recommendation: string;
    if (savings.paybackPeriod <= 12) {
      recommendation = `🟢 Отличная инвестиция! Окупится за ${Math.round(savings.paybackPeriod)} месяцев.`;
    } else if (savings.paybackPeriod <= 24) {
      recommendation = `🟡 Хорошая экономия. Окупится за ${Math.round(savings.paybackPeriod)} месяцев.`;
    } else if (savings.paybackPeriod < Infinity) {
      recommendation = `🟠 Долгосрочная экономия. Окупится за ${Math.round(savings.paybackPeriod)} месяцев.`;
    } else {
      recommendation = `🔴 Замена не рекомендуется - нет экономии.`;
    }
    
    alternatives.push({
      originalLight: light,
      ledReplacement,
      upfrontCost: ledCost,
      monthlySavings: savings.dailySavings * 30,
      annualSavings: savings.annualSavings,
      paybackPeriod: savings.paybackPeriod,
      co2Reduction: savings.co2Reduction,
      recommendation
    });
  }
  
  // Сортируем по сроку окупаемости (лучшие предложения первыми)
  return alternatives.sort((a, b) => a.paybackPeriod - b.paybackPeriod);
}

/**
 * Поиск подходящей LED замены
 */
function findLEDReplacement(originalLight: LightSource): Partial<LightSource> {
  // Рассчитываем необходимую мощность LED для того же светового потока
  const requiredLumens = originalLight.intensity;
  const ledEfficiency = LAMP_EFFICIENCY.LED;
  const requiredLEDPower = Math.ceil(requiredLumens / ledEfficiency);
  
  // Ограничиваем мощность разумными пределами
  const ledPower = Math.max(3, Math.min(requiredLEDPower, 50));
  
  return {
    power: ledPower,
    efficiency: ledEfficiency,
    intensity: ledPower * ledEfficiency, // Пересчитываем люмены
    temperature: originalLight.temperature, // Сохраняем цветовую температуру
    type: originalLight.type
  };
}

/**
 * Оценка стоимости LED лампы на основе мощности
 */
function estimateLEDCost(power: number): number {
  // Базовая стоимость + стоимость за Ватт
  const baseCost = 8; // $8 базовая стоимость
  const costPerWatt = 1.2; // $1.2 за Ватт
  
  return Math.round((baseCost + power * costPerWatt) * 100) / 100;
}

/**
 * Комплексный анализ энергоэффективности для всех источников света
 */
export function analyzeEnergyEfficiency(lights: LightSource[]): EnergyAnalysis {
  // Текущая настройка
  const currentCalculations = lights.map(light => 
    calculateEnergyConsumption(light)
  );
  
  const currentSetup = {
    totalPower: lights.reduce((sum, light) => sum + light.power, 0),
    dailyCost: currentCalculations.reduce((sum, calc) => sum + calc.calculations.dailyCost, 0),
    annualCost: currentCalculations.reduce((sum, calc) => sum + calc.calculations.annualCost, 0),
    co2Emissions: currentCalculations.reduce((sum, calc) => sum + calc.calculations.co2Emissions, 0)
  };
  
  // Рекомендуемая LED настройка
  const ledAlternatives = suggestLEDAlternatives(lights);
  const ledLights = lights.map(light => {
    const alternative = ledAlternatives.find(alt => alt.originalLight.id === light.id);
    if (alternative) {
      return { ...light, ...alternative.ledReplacement };
    }
    return light;
  });
  
  const recommendedCalculations = ledLights.map(light => 
    calculateEnergyConsumption(light)
  );
  
  const recommendedSetup = {
    totalPower: ledLights.reduce((sum, light) => sum + light.power, 0),
    dailyCost: recommendedCalculations.reduce((sum, calc) => sum + calc.calculations.dailyCost, 0),
    annualCost: recommendedCalculations.reduce((sum, calc) => sum + calc.calculations.annualCost, 0),
    co2Emissions: recommendedCalculations.reduce((sum, calc) => sum + calc.calculations.co2Emissions, 0)
  };
  
  // Расчет экономии
  const savings = {
    powerSavings: currentSetup.totalPower - recommendedSetup.totalPower,
    dailySavings: currentSetup.dailyCost - recommendedSetup.dailyCost,
    annualSavings: currentSetup.annualCost - recommendedSetup.annualCost,
    co2Reduction: currentSetup.co2Emissions - recommendedSetup.co2Emissions,
    paybackPeriod: 0 // Будет рассчитан ниже
  };
  
  // Расчет срока окупаемости для всей системы
  const totalUpfrontCost = ledAlternatives.reduce((sum, alt) => sum + alt.upfrontCost, 0);
  savings.paybackPeriod = savings.annualSavings > 0 ? 
    Math.round((totalUpfrontCost / savings.annualSavings) * 12 * 10) / 10 : Infinity;
  
  return {
    currentSetup,
    recommendedSetup,
    savings,
    ledAlternatives
  };
}

/**
 * Форматирование сообщения об экономии
 */
export function formatSavingsMessage(savings: EnergyAnalysis['savings']): string {
  if (savings.annualSavings <= 0) {
    return "Текущая настройка уже оптимальна по энергопотреблению.";
  }
  
  const annualSavingsFormatted = Math.round(savings.annualSavings);
  const paybackFormatted = savings.paybackPeriod === Infinity ? 
    "неопределенный" : `${savings.paybackPeriod} мес.`;
  
  return `💰 Вы сэкономите примерно $${annualSavingsFormatted} в год с этой настройкой. ` +
         `Срок окупаемости: ${paybackFormatted}. ` +
         `🌱 Сокращение CO₂: ${Math.round(savings.co2Reduction)} кг/год.`;
}

/**
 * Генерация рекомендаций по энергоэффективности
 */
export function generateEnergyRecommendations(
  energyAnalysis: EnergyAnalysis
): LightingRecommendation[] {
  const recommendations: LightingRecommendation[] = [];
  
  // Рекомендация по общей замене на LED
  if (energyAnalysis.savings.annualSavings > 50) {
    recommendations.push({
      id: 'led_upgrade_all',
      type: 'replacement',
      title: 'Замена всех ламп на LED',
      description: `Замените все лампы на LED для экономии $${Math.round(energyAnalysis.savings.annualSavings)} в год`,
      suggestedLights: energyAnalysis.ledAlternatives.map(alt => alt.ledReplacement),
      priority: energyAnalysis.savings.paybackPeriod <= 12 ? 'high' : 'medium',
      estimatedCost: energyAnalysis.ledAlternatives.reduce((sum, alt) => sum + alt.upfrontCost, 0),
      estimatedSavings: energyAnalysis.savings.annualSavings
    });
  }
  
  // Рекомендации по отдельным лампам с лучшей окупаемостью
  const bestAlternatives = energyAnalysis.ledAlternatives
    .filter((alt: any) => alt.paybackPeriod <= 18)
    .slice(0, 3);
  
  for (const alternative of bestAlternatives) {
    const alt = alternative as any;
    recommendations.push({
      id: `led_upgrade_${alt.originalLight.id}`,
      type: 'replacement',
      title: `Замена лампы "${alt.originalLight.id}" на LED`,
      description: `${alt.recommendation} Экономия: $${Math.round(alt.annualSavings)}/год`,
      suggestedLights: [alt.ledReplacement],
      priority: alt.paybackPeriod <= 6 ? 'high' : 'medium',
      estimatedCost: alt.upfrontCost,
      estimatedSavings: alt.annualSavings
    });
  }
  
  // Рекомендация по оптимизации использования
  if (energyAnalysis.currentSetup.totalPower > 500) {
    recommendations.push({
      id: 'usage_optimization',
      type: 'intensity',
      title: 'Оптимизация режимов использования',
      description: 'Рассмотрите использование диммеров и датчиков движения для дополнительной экономии',
      suggestedLights: [],
      priority: 'low',
      estimatedSavings: energyAnalysis.currentSetup.annualCost * 0.15 // 15% дополнительной экономии
    });
  }
  
  return recommendations.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}

/**
 * Сравнение эффективности двух световых решений
 */
export function compareEfficiency(
  setup1: LightSource[],
  setup2: LightSource[],
  label1: string = "Вариант 1",
  label2: string = "Вариант 2"
): {
  setup1Analysis: EnergyAnalysis;
  setup2Analysis: EnergyAnalysis;
  comparison: {
    betterOption: string;
    powerDifference: number;
    costDifference: number;
    co2Difference: number;
    recommendation: string;
  };
} {
  const setup1Analysis = analyzeEnergyEfficiency(setup1);
  const setup2Analysis = analyzeEnergyEfficiency(setup2);
  
  const powerDiff = setup1Analysis.currentSetup.totalPower - setup2Analysis.currentSetup.totalPower;
  const costDiff = setup1Analysis.currentSetup.annualCost - setup2Analysis.currentSetup.annualCost;
  const co2Diff = setup1Analysis.currentSetup.co2Emissions - setup2Analysis.currentSetup.co2Emissions;
  
  let betterOption: string;
  let recommendation: string;
  
  if (Math.abs(costDiff) < 10) {
    betterOption = "Примерно равны";
    recommendation = "Оба варианта имеют схожую энергоэффективность. Выбирайте на основе других критериев.";
  } else if (costDiff > 0) {
    betterOption = label2;
    recommendation = `${label2} более энергоэффективен. Экономия: $${Math.round(Math.abs(costDiff))}/год.`;
  } else {
    betterOption = label1;
    recommendation = `${label1} более энергоэффективен. Экономия: $${Math.round(Math.abs(costDiff))}/год.`;
  }
  
  return {
    setup1Analysis,
    setup2Analysis,
    comparison: {
      betterOption,
      powerDifference: Math.round(powerDiff),
      costDifference: Math.round(costDiff),
      co2Difference: Math.round(co2Diff),
      recommendation
    }
  };
}