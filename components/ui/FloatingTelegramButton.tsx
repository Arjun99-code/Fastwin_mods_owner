
import React from 'react';

const TelegramIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.78 18.65l.28-4.23l7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3L3.64 12c-.88-.25-.89-1.02.2-1.3l15.97-6.16c.73-.28 1.45.16 1.18 1.3l-2.43 11.53c-.22.99-1.14 1.22-1.78.73l-4.52-3.71-2.12 2.05c-.24.24-.45.46-.8.46l.32-4.42z" />
    </svg>
);


export const FloatingTelegramButton: React.FC = () => {
    return (
        <a
            href="https://t.me/FASTWIN_MOD_OFFICIAL"
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-16 h-16 bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-full shadow-lg shadow-blue-500/50 hover:scale-110 transition-transform duration-300 ease-in-out"
            aria-label="Join us on Telegram"
        >
            <TelegramIcon />
        </a>
    );
};
