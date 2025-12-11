
import { 
  DollarSign, 
  Lightbulb, 
  Thermometer, 
  AlertTriangle, 
  TrendingUp,
  Leaf,
  Zap
} from 'lucide-react';
import { 
  useAppStore, 
  useTotalLumens, 
  useTotalPower, 
  useTargetLux, 
  useEnergyAnalysis,
  useLightingAnalysis 
} from '../store';
import { RecommendationsPanel } from './RecommendationsPanel';

export function ResultsPanel() {
  const { room, lights } = useAppStore();
  const totalLumens = useTotalLumens();
  const totalPower = useTotalPower();
  const targetLux = useTargetLux();
  const energyAnalysis = useEnergyAnalysis();
  const lightingAnalysis = useLightingAnalysis();

  // Расчет средней цветовой температуры
  const averageTemperature = lights.length > 0 
    ? Math.round(lights.reduce((sum, light) => sum + light.temperature, 0) / lights.length)
    : 0;

  // Расчет экономии (заглушка)
  const annualSavings = energyAnalysis?.savings.annualSavings || 0;
  const co2Reduction = energyAnalysis?.savings.co2Reduction || 0;

  // Количество предупреждений
  const warningsCount = lightingAnalysis?.shadowWarnings.length || 0;

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Экономические показатели */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-300">Экономия в год</h4>
            <DollarSign className="text-green-400" size={20} />
          </div>
          <div className="text-2xl font-bold text-green-400">
            ${Math.round(annualSavings)}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {annualSavings > 0 ? 'При замене на LED' : 'Текущая настройка оптимальна'}
          </div>
        </div>

        {/* Общие люмены */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-300">Световой поток</h4>
            <Lightbulb className="text-blue-400" size={20} />
          </div>
          <div className="text-2xl font-bold text-blue-400">
            {totalLumens.toLocaleString()} лм
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Цель: {targetLux} люкс
          </div>
        </div>

        {/* Цветовая температура */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-300">Температура</h4>
            <Thermometer className="text-yellow-400" size={20} />
          </div>
          <div className="text-2xl font-bold text-yellow-400">
            {averageTemperature}K
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {averageTemperature < 3000 ? 'Теплый свет' : 
             averageTemperature < 4500 ? 'Нейтральный' : 'Холодный свет'}
          </div>
        </div>

        {/* Энергопотребление */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-300">Мощность</h4>
            <Zap className="text-purple-400" size={20} />
          </div>
          <div className="text-2xl font-bold text-purple-400">
            {totalPower} Вт
          </div>
          <div className="text-xs text-gray-400 mt-1">
            ~${Math.round(totalPower * 0.15 * 4 * 365 / 1000)} в год
          </div>
        </div>
      </div>

      {/* Предупреждения и рекомендации */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Предупреждения о тенях */}
        {warningsCount > 0 && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <AlertTriangle className="text-red-400 mr-2" size={20} />
              <h4 className="text-sm font-medium text-red-400">
                Обнаружены проблемы с тенями ({warningsCount})
              </h4>
            </div>
            <div className="text-sm text-red-300">
              {lightingAnalysis?.shadowWarnings[0]?.message || 
               'Некоторые источники света создают нежелательные тени в рабочих зонах.'}
            </div>
          </div>
        )}

        {/* Экологические показатели */}
        {co2Reduction > 0 && (
          <div className="bg-green-900/20 border border-green-700 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Leaf className="text-green-400 mr-2" size={20} />
              <h4 className="text-sm font-medium text-green-400">
                Экологическая польза
              </h4>
            </div>
            <div className="text-sm text-green-300">
              Сокращение CO₂: {Math.round(co2Reduction)} кг/год
            </div>
          </div>
        )}

        {/* Рекомендации по улучшению */}
        <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <TrendingUp className="text-blue-400 mr-2" size={20} />
            <h4 className="text-sm font-medium text-blue-400">
              Рекомендации
            </h4>
          </div>
          <div className="text-sm text-blue-300">
            {totalLumens === 0 
              ? 'Добавьте источники света для анализа освещения'
              : totalLumens < targetLux * (room.dimensions.length * room.dimensions.width)
              ? 'Рекомендуется добавить дополнительные источники света'
              : 'Освещение соответствует рекомендуемым стандартам'
            }
          </div>
        </div>

        {/* Статистика помещения */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-300 mb-2">
            Характеристики помещения
          </h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Площадь:</span>
              <span className="text-white">
                {(room.dimensions.length * room.dimensions.width).toFixed(1)} м²
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Объем:</span>
              <span className="text-white">
                {(room.dimensions.length * room.dimensions.width * room.dimensions.height).toFixed(1)} м³
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">LRV стен:</span>
              <span className="text-white">{room.wallLRV}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Источников света:</span>
              <span className="text-white">{lights.filter(l => l.isActive).length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Панель рекомендаций */}
      <div className="mt-4">
        <RecommendationsPanel />
      </div>
    </div>
  );
}