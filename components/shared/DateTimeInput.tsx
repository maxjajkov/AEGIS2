
import React from 'react';

interface DateTimeInputProps {
    dateLabel?: string;
    timeLabel?: string;
    dateValue: string;
    timeValue: string;
    onDateChange: (val: string) => void;
    onTimeChange: (val: string) => void;
    disabled?: boolean;
    className?: string;
}

export const DateTimeInput: React.FC<DateTimeInputProps> = ({
    dateLabel,
    timeLabel,
    dateValue,
    timeValue,
    onDateChange,
    onTimeChange,
    disabled = false,
    className = ""
}) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, type: 'date' | 'time') => {
        if (disabled) return;
        if (e.key === ' ') {
            e.preventDefault();
            const now = new Date();
            if (type === 'date') {
                onDateChange(now.toISOString().split('T')[0]);
            } else {
                onTimeChange(now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
            }
        }
    };

    return (
        <div className={`grid grid-cols-2 gap-3 ${className}`}>
            <div className="relative">
                {dateLabel && <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{dateLabel}</label>}
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-2.5 top-2 text-gray-400 text-lg pointer-events-none z-10">calendar_today</span>
                    <input 
                        className={`w-full border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg text-sm focus:ring-primary focus:border-primary pl-10 pr-2 py-2 block relative transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`} 
                        type="date" 
                        value={dateValue} 
                        onChange={(e) => onDateChange(e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'date')}
                        disabled={disabled}
                    />
                </div>
            </div>
            <div className="relative">
                {timeLabel && <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{timeLabel}</label>}
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-2.5 top-2 text-gray-400 text-lg pointer-events-none z-10">schedule</span>
                    <input 
                        className={`w-full border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg text-sm focus:ring-primary focus:border-primary pl-10 pr-2 py-2 block relative transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`} 
                        type="time" 
                        value={timeValue} 
                        onChange={(e) => onTimeChange(e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'time')}
                        disabled={disabled}
                    />
                </div>
            </div>
        </div>
    );
};
