import React from 'react';
import { Notification } from '../types';
import { InformationCircle, CheckCircle, Exclamation } from './icons/Icons';

interface NotificationsProps {
    notifications: Notification[];
}

const iconMap: Record<Notification['type'], React.ReactNode> = {
    info: <InformationCircle className="w-6 h-6 text-blue-500" />,
    success: <CheckCircle className="w-6 h-6 text-green-500" />,
    warning: <Exclamation className="w-6 h-6 text-yellow-500" />,
    error: <Exclamation className="w-6 h-6 text-red-500" />,
};

const borderMap: Record<Notification['type'], string> = {
    info: 'border-blue-500',
    success: 'border-green-500',
    warning: 'border-yellow-500',
    error: 'border-red-500',
};

const Notifications: React.FC<NotificationsProps> = ({ notifications }) => {
    if (notifications.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Notifications & Alerts</h2>
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <CheckCircle className="w-12 h-12 mx-auto text-green-400" />
                    <p className="mt-2">All caught up! No new alerts.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Notifications & Alerts</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {notifications.map(notification => (
                    <div key={notification.id} className={`p-4 flex items-start space-x-4 border-l-4 rounded-r-md bg-gray-50 dark:bg-gray-700/50 ${borderMap[notification.type]}`}>
                        <div className="flex-shrink-0">{iconMap[notification.type]}</div>
                        <div>
                            <p className="font-semibold">{notification.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{notification.message}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Notifications;
