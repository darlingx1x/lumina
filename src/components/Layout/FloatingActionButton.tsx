import React, { useState } from 'react';
import { 
  Plus, 
  Lightbulb, 
  Settings, 
  Zap, 
  Eye,
  X,
  Sparkles
} from 'lucide-react';
import { useAppStore } from '../../store';
import { FurnitureType, LightType } from '../../types';

export const FloatingActionButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { addFurniture, addLight, generateRecommendations, room } = useAppStore();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleQuickAddDesk = () => {
    const centerX = room.dimensions.length / 2;
    const centerZ = room.dimensions.width / 2;
    
    addFurniture({
      type: FurnitureType.DESK,
      position: { x: centerX, y: 0, z: centerZ },
      rotation: { x: 0, y: 0, z: 0 },
      dimensions: { width: 1.2, height: 0.75, depth: 0.6 },
      color: '#8B4513'
    });
    setIsOpen(false);
  };

  const handleQuickAddLight = () => {
    const centerX = room.dimensions.length / 2;
    const centerZ = room.dimensions.width / 2;
    
    addLight({
      type: LightType.CEILING,
      position: { x: centerX, y: room.dimensions.height - 0.1, z: centerZ },
      intensity: 1500,
      temperature: 4000,
      color: '#ffffff',
      isActive: true,
      power: 20,
      efficiency: 100
    });
    setIsOpen(false);
  };

  const handleQuickRecommendations = () => {
    generateRecommendations();
    setIsOpen(false);
  };

  const actions = [
    {
      icon: Settings,
      label: 'Добавить стол',
      color: 'bg-blue-600 hover:bg-blue-700',
      action: handleQuickAddDesk
    },
    {
      icon: Lightbulb,
      label: 'Добавить свет',
      color: 'bg-yellow-600 hover:bg-yellow-700',
      action: handleQuickAddLight
    },
    {
      icon: Sparkles,
      label: 'ИИ рекомендации',
      color: 'bg-purple-600 hover:bg-purple-700',
      action: handleQuickRecommendations
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Фоновые действия */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 space-y-3 animate-scale-in">
          {actions.map((action, index) => (
            <div
              key={index}
              className="flex items-center space-x-3 animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="bg-gray-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap glass-effect">
                {action.label}
              </span>
              <button
                onClick={action.action}
                className={`
                  ${action.color} text-white p-3 rounded-full shadow-lg
                  transition-all duration-200 hover-lift button-press
                `}
              >
                <action.icon size={20} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Главная кнопка */}
      <button
        onClick={toggleMenu}
        className={`
          w-14 h-14 rounded-full shadow-lg transition-all duration-300
          flex items-center justify-center text-white
          ${isOpen 
            ? 'bg-red-600 hover:bg-red-700 rotate-45' 
            : 'gradient-bg-primary hover:scale-110'
          }
          button-press hover-lift neon-blue
        `}
      >
        {isOpen ? <X size={24} /> : <Plus size={24} />}
      </button>
    </div>
  );
};