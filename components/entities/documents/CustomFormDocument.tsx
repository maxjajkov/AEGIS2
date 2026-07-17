
import React from 'react';
import { TemplateBlock } from '../../../types';

interface CustomFormDocumentProps {
    blocks: TemplateBlock[];
    onUpdateBlock: (id: string, val: string) => void;
    isLocked: boolean;
}

export const CustomFormDocument: React.FC<CustomFormDocumentProps> = ({ blocks, onUpdateBlock, isLocked }) => {
    return (
        <div className="flex-1 flex flex-col font-serif space-y-6">
            {blocks.map(block => (
                <div key={block.id} className="w-full">
                    {block.type === 'TEXT' ? (
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                            {block.content}
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <label className="block text-xs font-bold uppercase text-gray-500 font-sans tracking-wider">{block.content}</label>
                            {isLocked ? (
                                <div className="p-2 border-b border-black text-base font-medium min-h-[32px] bg-gray-50">
                                    {block.value || ''}
                                </div>
                            ) : (
                                <input 
                                    type="text" 
                                    className="w-full border-b border-black text-base font-medium p-2 bg-yellow-50/50 focus:bg-white focus:outline-none transition-colors"
                                    placeholder="..."
                                    value={block.value || ''}
                                    onChange={(e) => onUpdateBlock(block.id, e.target.value)}
                                />
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
