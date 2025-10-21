import React, { useEffect, useState } from 'react';
import { ICONS } from '../constants';

interface ToastProps {
  message: string;
}

const Toast: React.FC<ToastProps> = ({ message }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => {
            setVisible(false);
        }, 2800);

        return () => clearTimeout(timer);
    }, [message]);

    return (
        <div 
            className={`fixed bottom-5 right-5 flex items-center bg-blue-600 text-white py-3 px-5 rounded-xl shadow-2xl shadow-blue-500/30 transition-all duration-300 transform-gpu ${visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}
        >
            <div className="text-blue-100 mr-3">
                {message.includes('Level') || message.includes('Achievement') ? React.cloneElement(ICONS.trophy, { className: 'h-5 w-5' }) : React.cloneElement(ICONS.star, { className: 'h-5 w-5' })}
            </div>
            <span className="font-medium">{message}</span>
        </div>
    );
};

export default React.memo(Toast);