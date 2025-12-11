/**
 * Главный компонент панели выбора цвета стен
 */

import React, { useState, useCallback, useEffect } from 'react';
import { ChevronDown, ChevronRight, Palette, BookOpen, Heart, Eye } from 'lucide-react';
import { UnifiedColor, Material, ColorFormat, PreviewSettings } from '../../types/color';
import { useAppStore, useColorState } from '../../store';
import { createUnifiedColorFromHex } from '../../utils/colorConversion';

import { ColorPicker } from '../ColorPicker';
import { MaterialLibrary } from '../MaterialLibrary';
import { ColorPalette } from '../FavoriteColors';
import { LivePreview, PreviewToggle } from '../PreviewControls';

interface WallColorPanelProps {
  isExpanded?: boolean;
  onToggle?: () => void;
}

type ActiveTab = 'picker' | 'materials' | 'favorites' | 'preview';

export const WallColorPanel: React.FC<WallColorPanelProps> = ({
  isExpanded = true,
  onToggle
}) => {
  const { 
    room, 
    colorState, 
    setWallColorAdvanced, 
    setColorPreview, 
    applyColorPreview, 
    cancelColorPreview 
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('picker');
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [previewSettings, setPreviewSettings] = useState<PreviewSettings>({
    enabled: true,
    showInRealTime: true,
    hoverPreview: true,
    confirmBeforeApply: false
  });

  // Текущий цвет стен как UnifiedColor
  const currentWallColor = React.useMemo(() => {
    const result = createUnifiedColorFromHex(room.wallColor);
    return result.success ? result.data : colorState.current;
  }, [room.wallColor, colorState.current]);

  // Обработка изменения цвета
  const handleColorChange = useCallback((color: UnifiedColor) => {
    if (previewSettings.enabled && previewSettings.showInRealTime) {
      setColorPreview(color);
    } else {
      setWallColorAdvanced(color);
    }
  }, [previewSettings, setColorPreview, setWallColorAdvanced]);

  // Обработка предпросмотра
  const handlePreview = useCallback((color: UnifiedColor) => {
    if (previewSettings.enabled) {
      setColorPreview(color);
    }
  }, [previewSettings.enabled, setColorPreview]);

  // Обработка окончания предпросмотра
  const handlePreviewEnd = useCallback(() => {
    cancelColorPreview();
  }, [cancelColorPreview]);

  // Обработка применения предпросмотра
  const handleApplyPreview = useCallback(() => {
    if (previewSettings.confirmBeforeApply) {
      if (window.confirm('Применить изменения цвета стен?')) {
        applyColorPreview();
      }
    } else {
      applyColorPreview();
    }
  }, [previewSettings.confirmBeforeApply, applyColorPreview]);

  // Обработка выбора материала
  const handleMaterialSelect = useCallback((color: UnifiedColor, material: Material) => {
    setSelectedMaterial(material);
    handleColorChange(color);
  }, [handleColorChange]);

  // Обработка выбора избранного цвета
  const handleFavoriteColorSelect = useCallback((color: UnifiedColor) => {
    handleColorChange(color);
  }, [handleColorChange]);

  // Обработка изменения настроек предпросмотра
  const handlePreviewSettingsChange = useCallback((updates: Partial<PreviewSettings>) => {
    setPreviewSettings(prev => ({ ...prev, ...updates }));
  }, []);

  // Горячие клавиши
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'p':
            e.preventDefault();
            setPreviewSettings(prev => ({ ...prev, enabled: !prev.enabled }));
            break;
        }
      } else {
        switch (e.key) {
          case 'Enter':
            if (colorState.preview) {
              e.preventDefault();
              handleApplyPreview();
            }
            break;
          case 'Escape':
            if (colorState.preview) {
              e.preventDefault();
              handlePreviewEnd();
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [colorState.preview, handleApplyPreview, handlePreviewEnd]);

  const tabs = [
    { id: 'picker' as const, label: 'Выбор цвета', icon: Palette },
    { id: 'materials' as const, label: 'Материалы', icon: BookOpen },
    { id: 'favorites' as const, label: 'Избранное', icon: Heart },
    { id: 'preview' as const, label: 'Предпросмотр', icon: Eye }
  ];

  const SectionHeader: React.FC = () => (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-3 hover:bg-gray-700/50 transition-all duration-200 rounded-lg button-press hover-lift"
    >
      <div className="flex items-center space-x-3">
        <Palette size={18} className="text-blue-400" />
        <span className="font-medium">Цвет стен</span>
        <div 
          className="w-6 h-6 rounded border border-gray-600 shadow-inner"
          style={{ backgroundColor: currentWallColor.hex }}
        />
        <span className="px-2 py-1 glass-effect text-blue-400 text-xs rounded-full">
          LRV: {currentWallColor.lrv}%
        </span>
      </div>
      {isExpanded ? 
        <ChevronDown size={16} className="text-gray-400 transition-transform duration-200" /> : 
        <ChevronRight size={16} className="text-gray-400 transition-transform duration-200" />
      }
    </button>
  );

  return (
    <div className="space-y-2">
      <SectionHeader />
      
      {isExpanded && (
        <div className="pl-6 space-y-4 animate-fade-in">
          {/* Вкладки */}
          <div className="flex space-x-1 p-1 bg-gray-800/50 rounded-lg">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Содержимое вкладок */}
          <div className="min-h-96">
            {activeTab === 'picker' && (
              <ColorPicker
                color={colorState.preview || currentWallColor}
                onChange={handleColorChange}
                onPreview={handlePreview}
                onPreviewEnd={handlePreviewEnd}
                showFormatSelector={true}
                defaultFormat="hex"
              />
            )}

            {activeTab === 'materials' && (
              <MaterialLibrary
                onMaterialSelect={handleMaterialSelect}
                selectedMaterial={selectedMaterial || undefined}
              />
            )}

            {activeTab === 'favorites' && (
              <ColorPalette
                onColorSelect={handleFavoriteColorSelect}
                currentColor={colorState.preview || currentWallColor}
                showAddButton={true}
              />
            )}

            {activeTab === 'preview' && (
              <div className="space-y-6">
                <PreviewToggle
                  settings={previewSettings}
                  onSettingsChange={handlePreviewSettingsChange}
                  isPreviewActive={!!colorState.preview}
                />
                
                <LivePreview
                  originalColor={currentWallColor}
                  previewColor={colorState.preview}
                  onPreviewStart={handlePreview}
                  onPreviewEnd={handlePreviewEnd}
                  onApplyPreview={handleApplyPreview}
                  isPreviewActive={!!colorState.preview}
                  showControls={true}
                />
              </div>
            )}
          </div>

          {/* Статус предпросмотра */}
          {colorState.preview && (
            <div className="p-3 bg-blue-900/20 border border-blue-700 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  <span className="text-sm text-blue-300 font-medium">
                    Предпросмотр активен
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleApplyPreview}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
                  >
                    Применить
                  </button>
                  <button
                    onClick={handlePreviewEnd}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
                  >
                    Отменить
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Информация о выбранном материале */}
          {selectedMaterial && (
            <div className="p-3 bg-green-900/20 border border-green-700 rounded-lg">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-6 h-6 rounded border border-gray-600"
                  style={{ backgroundColor: selectedMaterial.color }}
                />
                <div>
                  <div className="text-sm font-medium text-green-300">
                    Материал: {selectedMaterial.name}
                  </div>
                  <div className="text-xs text-green-200">
                    {selectedMaterial.manufacturer} • LRV: {selectedMaterial.lrv}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};