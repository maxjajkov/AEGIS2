
import React from 'react';
import { RichTextEditor } from '../../shared/RichTextEditor';

interface FreeTextDocumentProps {
    value: string;
    onChange: (value: string) => void;
    isLocked: boolean;
}

export const FreeTextDocument: React.FC<FreeTextDocumentProps> = ({ value, onChange, isLocked }) => {
    if (isLocked) {
        return (
            <div className="prose max-w-none font-serif text-sm leading-relaxed whitespace-pre-wrap">
                <div dangerouslySetInnerHTML={{ __html: value || '' }} />
            </div>
        );
    }
    
    return (
        <RichTextEditor 
            value={value} 
            onChange={onChange} 
            placeholder="Beginnen Sie hier mit der Eingabe..."
            className="flex-1 border-none focus:ring-0 p-0 min-h-[500px]"
        />
    );
};
