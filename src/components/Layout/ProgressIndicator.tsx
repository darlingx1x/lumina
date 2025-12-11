import React from 'react';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { useAppStore, useRoom, useFurniture, useLights } from '../../store';

export const ProgressIndicator: React.FC = () => {
  const room = useRoom();
  const furniture = useFurniture();
  const lights = useLights();
  const { ui } = useAppStore();

  const steps = [
    {
      id: 'room',
      title: 'Настройка помещения',
      description: 'Размеры, тип, цвет стен',
      completed: room.dimensions.length > 0 && room.dimensions.width > 0,
      progress: 100
    },
    {
      id: 'furniture',
      title: 'Размещение мебели',
      description: 'Добавьте мебель в помещение',
      completed: furniture.length > 0,
      progress: Math.min(furniture.length * 50, 100)
    },
    {
      id: 'lighting',
      title: 'Планирование освещения',
      description: 'Добавьте источники света',
      completed: lights.length > 0,
      progress: Math.min(lights.length * 33, 100)
    },
    {
      id: 'analysis',
      title: 'Анализ и оптимизация',
      description: 'Получите рекомендации ИИ',
      completed: ui.isCalculating || false,
      progress: ui.isCalculating ? 100 : 0
    }
  ];

  const completedSteps = steps.filter(step => step.completed).length;
  const overallProgress = (completedSteps / steps.length) * 100;

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Прогресс проекта</h3>
        <span className="text-sm text-gray-400">
          {completedSteps}/{steps.length} завершено
        </span>
      </div>

      {/* Общий прогресс */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-300">Общий прогресс</span>
          <span className="text-sm font-medium text-blue-400">
            {Math.round(overallProgress)}%
          </span>
        </div>
        <div className="progress-bar h-2">
          <div 
            className="progress-fill h-full transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Шаги */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-start space-x-3">
            {/* Иконка статуса */}
            <div className="flex-shrink-0 mt-1">
              {step.completed ? (
                <CheckCircle size={20} className="text-green-400" />
              ) : (
                <Circle size={20} className="text-gray-500" />
              )}
            </div>

            {/* Содержимое шага */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className={`text-sm font-medium ${
                  step.completed ? 'text-white' : 'text-gray-400'
                }`}>
                  {step.title}
                </h4>
                {step.progress > 0 && (
                  <span className="text-xs text-gray-500">
                    {step.progress}%
                  </span>
                )}
              </div>
              
              <p className="text-xs text-gray-500 mb-2">
                {step.description}
              </p>

              {/* Прогресс шага */}
              {step.progress > 0 && (
                <div className="progress-bar h-1">
                  <div 
                    className="progress-fill h-full transition-all duration-300"
                    style={{ width: `${step.progress}%` }}
                  />
                </div>
              )}
            </div>

            {/* Стрелка к следующему шагу */}
            {index < steps.length - 1 && (
              <div className="flex-shrink-0 mt-1">
                <ArrowRight size={16} className="text-gray-600" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Следующий шаг */}
      {completedSteps < steps.length && (
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-blue-400 font-medium">
              Следующий шаг: {steps[completedSteps].title}
            </span>
          </div>
        </div>
      )}

      {/* Завершение */}
      {completedSteps === steps.length && (
        <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle size={16} className="text-green-400" />
            <span className="text-sm text-green-400 font-medium">
              Проект готов! Все этапы завершены.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};