
import { Loader2 } from 'lucide-react';

export function LoadingOverlay() {
  return (
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
      <div className="bg-gray-800 rounded-lg p-6 flex items-center space-x-4">
        <Loader2 className="animate-spin text-blue-400" size={24} />
        <div>
          <h3 className="text-white font-medium">Выполняется расчет</h3>
          <p className="text-gray-400 text-sm">Анализируем освещение и тени...</p>
        </div>
      </div>
    </div>
  );
}