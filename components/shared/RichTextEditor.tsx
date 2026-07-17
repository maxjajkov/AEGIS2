import React, { useRef, useEffect } from 'react';

interface RichTextEditorProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder, className }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
        // Only update if content is drastically different to avoid cursor jumping
        if (editorRef.current.innerHTML === '' || (value && value !== editorRef.current.innerHTML && !editorRef.current.matches(':focus'))) {
             editorRef.current.innerHTML = value || '';
        }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={editorRef}
        contentEditable
        className="w-full min-h-[300px] p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all overflow-y-auto prose dark:prose-invert max-w-none text-sm"
        onInput={handleInput}
        style={{
            fontFamily: '"Public Sans", sans-serif',
            lineHeight: '1.6'
        }}
        data-placeholder={placeholder}
      />
      {!value && (
          <div className="absolute top-4 left-4 text-gray-400 pointer-events-none text-sm">
              {placeholder || 'Geben Sie den Sachverhalt ein...'}
          </div>
      )}
    </div>
  );
};