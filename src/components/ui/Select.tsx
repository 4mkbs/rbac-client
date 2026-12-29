import React, { memo, forwardRef, useId } from 'react';

interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
    label?: string;
    error?: string;
    options: SelectOption[];
    placeholder?: string;
    onChange?: (value: string) => void;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, options, placeholder, className = '', id, onChange, ...props }, ref) => {
        const generatedId = useId();
        const selectId = id || generatedId;

        const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
            onChange?.(e.target.value);
        };

        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={selectId}
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    id={selectId}
                    onChange={handleChange}
                    className={`
            block w-full bg-white px-3 py-2 border rounded-md shadow-sm 
            focus:outline-none focus:ring-2 focus:ring-offset-0
            sm:text-sm 
            ${error
                            ? 'border-red-300 focus:ring-red-500 focus:border-red-500 '
                            : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500 '
                        }
            ${props.disabled ? 'bg-panel cursor-not-allowed' : ''}
            ${className}
          `}
                    {...props}
                >
                    {placeholder && (
                        <option value="" disabled>
                            {placeholder}
                        </option>
                    )}
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && (
                    <p className="mt-1 text-sm text-red-600 ">{error}</p>
                )}
            </div>
        );
    }
);

Select.displayName = 'Select';

export default memo(Select);
