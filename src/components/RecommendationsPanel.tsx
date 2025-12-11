import React from 'react';
import { 
  Lightbulb, 
  MapPin, 
  Zap, 
  Thermometer, 
  Star, 
  CheckCircle, 
  AlertTriangle,
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { useAppStore, useLightingAnalysis } from '../store';
import { LightingRecommendation } from '../types';

export const RecommendationsPanel: React.FC = () => {
  const { generateRecommendations, applyRecommendation } = useAppStore();
  const lightingAnalysis = useLightingAnalysis();

  const handleGenerateRecommendations = () => {
    generateRecommendations();
  };

  const handleApplyRecommendation = (recommendationId: string) => {
    applyRecommendation(recommendationId);
    
    // Показываем уведомление об успешном применении
    if ((window as any).addNotification) {
      (window as any).addNotification({
        type: 'success',
        title: 'Рекомендация применена',
        message: 'Источники света добавлены в соответствии с рекомендацией',
        duration: 3000
      });
    }
  };

  const getPriorityIcon = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'medium':
        return <Star className="w-4 h-4 text-yellow-400" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
    }
  };

  const getTypeIcon = (type: LightingRecommendation['type']) => {
    switch (type) {
      case 'placement':
        return <MapPin className="w-4 h-4" />;
      case 'intensity':
        return <Lightbulb className="w-4 h-4" />;
      case 'temperature':
        return <Thermometer className="w-4 h-4" />;
      case 'replacement':
        return <Zap className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: LightingRecommendation['type']) => {
    switch (type) {
      case 'placement':
        return 'Размещение';
      case 'intensity':
        return 'Интенсивность';
      case 'temperature':
        return 'Температура';
      case 'replacement':
        return 'Замена';
    }
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return 'border-red-500 bg-red-500/10';
      case 'medium':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'low':
        return 'border-green-500 bg-green-500/10';
    }
  };

  return (
    <div className="space-y-4">
      {/* Заголовок с действиями */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">ИИ Рекомендации</h3>
            <p className="text-sm text-gray-400">Персональные советы по освещению</p>
          </div>
        </div>
        
        <button
          onClick={handleGenerateRecommendations}
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all duration-200 flex items-center space-x-2"
        >
          <TrendingUp size={16} />
          <span>Анализировать</span>
        </button>
      </div>

      {!lightingAnalysis?.recommendations?.length ? (
        <div className="text-center py-12 bg-gray-800/50 rounded-xl border border-gray-700">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h4 className="text-lg font-medium text-white mb-2">
            Готовы к анализу?
          </h4>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            ИИ проанализирует ваше помещение и предложит оптимальные решения для освещения
          </p>
          <button
            onClick={handleGenerateRecommendations}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all duration-200 flex items-center space-x-2 mx-auto"
          >
            <Sparkles size={18} />
            <span>Получить рекомендации</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {lightingAnalysis.recommendations.map((recommendation, index) => (
            <div
              key={recommendation.id}
              className={`
                ${getPriorityColor(recommendation.priority)}
                border rounded-xl p-5 backdrop-blur-sm
                transform transition-all duration-200 hover:scale-[1.02]
              `}
            >
              {/* Заголовок рекомендации */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-gray-700 rounded-lg">
                    {getTypeIcon(recommendation.type)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                        {getTypeLabel(recommendation.type)}
                      </span>
                      {getPriorityIcon(recommendation.priority)}
                    </div>
                    <h4 className="font-semibold text-white text-lg">
                      {recommendation.title}
                    </h4>
                  </div>
                </div>
                
                {recommendation.suggestedLights.length > 0 && (
                  <button
                    onClick={() => handleApplyRecommendation(recommendation.id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all duration-200 flex items-center space-x-2 group"
                  >
                    <span>Применить</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>

              {/* Описание */}
              <p className="text-gray-300 mb-4 leading-relaxed">
                {recommendation.description}
              </p>

              {/* Метрики */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-6">
                  {recommendation.estimatedCost && (
                    <div className="flex items-center space-x-2 text-sm">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-gray-400">Стоимость:</span>
                      <span className="text-white font-medium">${recommendation.estimatedCost}</span>
                    </div>
                  )}
                  {recommendation.estimatedSavings && (
                    <div className="flex items-center space-x-2 text-sm">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-gray-400">Экономия:</span>
                      <span className="text-green-400 font-medium">
                        ${Math.round(recommendation.estimatedSavings)}/год
                      </span>
                    </div>
                  )}
                </div>
                
                {recommendation.suggestedLights.length > 0 && (
                  <div className="flex items-center space-x-2 text-sm text-blue-400">
                    <Lightbulb size={14} />
                    <span>{recommendation.suggestedLights.length} источник(ов)</span>
                  </div>
                )}
              </div>

              {/* Детали источников света */}
              {recommendation.suggestedLights.length > 0 && (
                <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                  <h5 className="text-sm font-medium text-gray-300 mb-3">Предлагаемые источники:</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recommendation.suggestedLights.map((light, lightIndex) => (
                      <div key={lightIndex} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">
                            {light.type === 'ceiling' ? '🔆' : 
                             light.type === 'pendant' ? '💡' : 
                             light.type === 'floor' ? '🏠' : '💡'}
                          </span>
                          <span className="text-sm text-gray-300">
                            {light.type === 'ceiling' ? 'Потолочный' : 
                             light.type === 'pendant' ? 'Подвесной' : 
                             light.type === 'floor' ? 'Напольный' : 'Светильник'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-gray-400">
                          {light.intensity && <span>{light.intensity} лм</span>}
                          {light.temperature && <span>{light.temperature}K</span>}
                          {light.power && <span>{light.power}W</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};