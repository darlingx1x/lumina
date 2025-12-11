import React, { useState } from 'react';
import { 
  ChevronUp, 
  ChevronDown, 
  DollarSign, 
  Lightbulb, 
  Thermometer, 
  Zap,
  TrendingUp,
  AlertTriangle,
  Leaf,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { 
  useTotalLumens, 
  useTotalPower, 
  useTargetLux, 
  useEnergyAnalysis,
  useLightingAnalysis,
  useAppStore
} from '../../store';
import { RecommendationsPanel } from '../RecommendationsPanel';

export const BottomPanel: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'recommendations' | 'analysis'>('stats');
  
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

  const annualSavings = energyAnalysis?.savings.annualSavings || 0;
  const co2Reduction = energyAnalysis?.savings.co2Reduction || 0;
  const warningsCount = lightingAnalysis?.shadowWarnings.length || 0;

  const tabs = [
    { id: 'stats', label: 'Статистика', icon: BarChart3 },
    { id: 'recommendations', label: 'Рекомендации', icon: Sparkles },
    { id: 'analysis', label: 'Анализ', icon: TrendingUp }
  ];

  return (
    <div className="glass-effect-dark border-t border-gray-700 relative animate-slide-in-bottom">
      {/* Кнопка сворачивания/разворачивания */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -top-3 left-1/2 transform -translate-x-1/2 glass-effect hover:bg-gray-600 rounded-full p-2 border border-gray-600 transition-all duration-200 z-10 button-press hover-lift"
      >
        {isExpanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
      </button>

      {/* Компактная панель (всегда видна) */}
      <div className="px-4 py-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Световой поток */}
          <div className="flex items-center space-x-3 card-hover p-2 rounded-lg">
            <div className="p-2 glass-effect rounded-lg hover-glow">
              <Lightbulb className="text-blue-400" size={16} />
            </div>
            <div>
              <div className="text-lg font-bold text-blue-400">
                {totalLumens.toLocaleString()}
              </div>
              <div className="text-xs text-gray-400">лм</div>
            </div>
          </div>

          {/* Мощность */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Zap className="text-purple-400" size={16} />
            </div>
            <div>
              <div className="text-lg font-bold text-purple-400">{totalPower}</div>
              <div className="text-xs text-gray-400">Вт</div>
            </div>
          </div>

          {/* Температура */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Thermometer className="text-yellow-400" size={16} />
            </div>
            <div>
              <div className="text-lg font-bold text-yellow-400">{averageTemperature}</div>
              <div className="text-xs text-gray-400">K</div>
            </div>
          </div>

          {/* Экономия */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <DollarSign className="text-green-400" size={16} />
            </div>
            <div>
              <div className="text-lg font-bold text-green-400">${Math.round(annualSavings)}</div>
              <div className="text-xs text-gray-400">в год</div>
            </div>
          </div>
        </div>
      </div>

      {/* Расширенная панель */}
      {isExpanded && (
        <div className="border-t border-gray-700">
          {/* Вкладки */}
          <div className="flex border-b border-gray-700">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 px-4 py-3 text-sm transition-colors ${
                  activeTab === id
                    ? 'bg-gray-700 text-white border-b-2 border-blue-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Содержимое вкладок */}
          <div className="p-4 max-h-96 overflow-y-auto">
            {activeTab === 'stats' && (
              <div className="space-y-4">
                {/* Детальная статистика */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Характеристики помещения</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Площадь:</span>
                        <span className="text-white">{(room.dimensions.length * room.dimensions.width).toFixed(1)} м²</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Объем:</span>
                        <span className="text-white">{(room.dimensions.length * room.dimensions.width * room.dimensions.height).toFixed(1)} м³</span>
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

                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Освещение</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Общий поток:</span>
                        <span className="text-white">{totalLumens.toLocaleString()} лм</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Цель:</span>
                        <span className="text-white">{targetLux} люкс</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Средняя температура:</span>
                        <span className="text-white">{averageTemperature}K</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Общая мощность:</span>
                        <span className="text-white">{totalPower} Вт</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Экономика</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Экономия в год:</span>
                        <span className="text-green-400">${Math.round(annualSavings)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Стоимость в год:</span>
                        <span className="text-white">~${Math.round(totalPower * 0.15 * 4 * 365 / 1000)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">CO₂ сокращение:</span>
                        <span className="text-green-400">{Math.round(co2Reduction)} кг</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'recommendations' && (
              <RecommendationsPanel />
            )}

            {activeTab === 'analysis' && (
              <div className="space-y-4">
                {/* Предупреждения и анализ */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {warningsCount > 0 && (
                    <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <AlertTriangle className="text-red-400 mr-2" size={20} />
                        <h4 className="text-sm font-medium text-red-400">
                          Проблемы с тенями ({warningsCount})
                        </h4>
                      </div>
                      <div className="text-sm text-red-300">
                        {lightingAnalysis?.shadowWarnings[0]?.message || 
                         'Некоторые источники света создают нежелательные тени в рабочих зонах.'}
                      </div>
                    </div>
                  )}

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

                  <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <TrendingUp className="text-blue-400 mr-2" size={20} />
                      <h4 className="text-sm font-medium text-blue-400">
                        Общая оценка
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
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};