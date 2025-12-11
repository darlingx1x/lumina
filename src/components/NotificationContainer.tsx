
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useNotifications, useSettingsStore } from '../store/settings';

export function NotificationContainer() {
  const notifications = useNotifications();
  const { removeNotification } = useSettingsStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => {
        const Icon = {
          success: CheckCircle,
          error: AlertCircle,
          warning: AlertTriangle,
          info: Info
        }[notification.type];

        const bgColor = {
          success: 'bg-green-900/90 border-green-700',
          error: 'bg-red-900/90 border-red-700',
          warning: 'bg-yellow-900/90 border-yellow-700',
          info: 'bg-blue-900/90 border-blue-700'
        }[notification.type];

        const iconColor = {
          success: 'text-green-400',
          error: 'text-red-400',
          warning: 'text-yellow-400',
          info: 'text-blue-400'
        }[notification.type];

        return (
          <div
            key={notification.id}
            className={`${bgColor} border rounded-lg p-4 shadow-lg backdrop-blur-sm animate-in slide-in-from-right duration-300`}
          >
            <div className="flex items-start">
              <Icon className={`${iconColor} mr-3 mt-0.5 flex-shrink-0`} size={20} />
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-white">
                  {notification.title}
                </h4>
                <p className="text-sm text-gray-300 mt-1">
                  {notification.message}
                </p>
                
                {notification.actions && notification.actions.length > 0 && (
                  <div className="mt-3 flex space-x-2">
                    {notification.actions.map((action, index) => (
                      <button
                        key={index}
                        onClick={action.action}
                        className="text-xs px-2 py-1 bg-white/10 hover:bg-white/20 rounded transition-colors"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <button
                onClick={() => removeNotification(notification.id)}
                className="ml-2 text-gray-400 hover:text-white transition-colors flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}