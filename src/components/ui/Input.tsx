import React, { memo, forwardRef, useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, helperText, className = '', id, ...props }, ref) => {
        const generatedId = useId();
        const inputId = id || generatedId;

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={`
            block w-full px-3 py-2 border rounded-md shadow-sm 
            placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0
            sm:text-sm 
            ${error
                            ? 'border-red-300 focus:ring-red-500 focus:border-red-500 '
                            : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500 '
                        }
            ${props.disabled ? 'bg-panel cursor-not-allowed' : ''}
            ${className}
          `}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-sm text-red-600 ">{error}</p>
                )}
                {helperText && !error && (
                    <p className="mt-1 text-sm text-soft ">{helperText}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default memo(Input);
