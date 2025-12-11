import { useEffect, useState } from 'react';
import { useAppStore, useRoom } from './store';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { BottomPanel } from './components/Layout/BottomPanel';
import { FloatingActionButton } from './components/Layout/FloatingActionButton';
import { Scene } from './components/Scene.tsx';
import { NotificationContainer } from './components/NotificationContainer.tsx';
import { LoadingOverlay } from './components/LoadingOverlay.tsx';

function App() {
  const { ui, resetAnalysis } = useAppStore();
  const room = useRoom();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Сброс анализа при изменении конфигурации
  useEffect(() => {
    resetAnalysis();
  }, [room.dimensions, room.wallColor, resetAnalysis]);

  // Обработка полноэкранного режима
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col relative overflow-hidden">
      {/* Заголовок */}
      <Header 
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={toggleSidebar}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      {/* Основная область */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Боковая панель */}
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />

        {/* Центральная 3D сцена */}
        <main className="flex-1 relative min-w-0 bg-gray-900">
          <Scene />
          
          {/* Оверлей загрузки */}
          {ui.isCalculating && <LoadingOverlay />}
        </main>
      </div>

      {/* Нижняя панель */}
      <BottomPanel />

      {/* Контейнер уведомлений */}
      <NotificationContainer />

      {/* Плавающая кнопка действий */}
      <FloatingActionButton />
    </div>
  );
}

export default App;
