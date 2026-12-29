import React, { memo } from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'success' | 'warning' | 'danger' | 'info' | 'gray';
    className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', className = '' }) => {
    const variantClasses = {
        success: 'bg-done text-done-text',
        warning: 'bg-ending text-ending-text',
        danger: 'bg-close text-close-text',
        info: 'bg-primary-50 text-primary-800',
        gray: 'bg-panel text-gray-800 ',
    };

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}
        >
            {children}
        </span>
    );
};

export default memo(Badge);
