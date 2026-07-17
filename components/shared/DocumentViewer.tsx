
import React from 'react';
import { FileEntry } from '../dashboard/templates/TemplateEntries';

interface DocumentViewerProps {
    file: FileEntry;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ file }) => {
    const renderPDF = () => {
        const content = file.content || {};
        return (
            <div className="bg-white text-black p-[15mm] md:p-[20mm] shadow-xl w-full max-w-[210mm] min-h-[297mm] mx-auto font-serif relative border border-gray-200 my-4">
                <div className="flex justify-between border-b-2 border-black pb-4 mb-8">
                    <div>
                        <h1 className="text-lg font-black uppercase">Polizei Nordrhein-Westfalen</h1>
                        <p className="text-xs uppercase tracking-widest">{file.author || 'Dienststelle 12'}</p>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                        <p>Datum: {file.date}</p>
                        <p>ID: {file.id}</p>
                    </div>
                </div>
                
                <h2 className="text-xl font-bold underline mb-6 text-center">{content.header || file.title}</h2>
                
                <div className="text-sm leading-relaxed whitespace-pre-wrap min-h-[400px]">
                    {content.body || 'Kein Inhalt verfügbar.'}
                </div>

                <div className="mt-12 pt-4 border-t border-gray-200 text-[10px] italic text-gray-500">
                    {content.footer || 'Ende des Dokuments.'}
                </div>
                
                <div className="absolute bottom-8 right-[15mm] md:right-[20mm] text-center">
                    <div className="w-40 h-1 bg-gray-200 mb-1"></div>
                    <p className="text-[8px] uppercase font-bold">Elektronisch signiert</p>
                </div>
            </div>
        );
    };

    const renderXLSX = () => {
        const content = file.content || { columns: [], rows: [] };
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 w-full max-w-5xl mx-auto my-4">
                <div className="bg-green-700 text-white px-4 py-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">table_view</span>
                    <span className="text-sm font-bold font-mono">{file.title}</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-900">
                                <th className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-[10px] font-black text-gray-400 uppercase w-10 text-center">#</th>
                                {content.columns.map((col: string) => (
                                    <th key={col} className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-xs font-black text-gray-500 uppercase">{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {content.rows.map((row: string[], idx: number) => (
                                <tr key={idx} className="hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors">
                                    <td className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-[10px] font-bold text-gray-400 text-center">{idx + 1}</td>
                                    {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300">{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-2 bg-gray-50 dark:bg-gray-900 flex gap-4 overflow-x-auto text-[10px] font-bold text-gray-400">
                    <span className="bg-white dark:bg-gray-800 px-3 py-1 rounded shadow-sm border border-green-500/30 text-green-600">Tabelle 1</span>
                    <span className="px-3 py-1 opacity-50">Tabelle 2</span>
                    <span className="px-3 py-1 opacity-50">Verknüpfungen</span>
                </div>
            </div>
        );
    };

    const renderText = () => {
        return (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl w-full max-w-4xl mx-auto flex flex-col min-h-[500px] my-4">
                <div className="p-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-gray-400">text_snippet</span>
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{file.title}</span>
                    </div>
                </div>
                <div className="flex-1 p-8 text-sm font-mono leading-relaxed bg-transparent border-none dark:text-gray-300 whitespace-pre-wrap">
                    {typeof file.content === 'string' ? file.content : JSON.stringify(file.content, null, 2)}
                </div>
            </div>
        );
    };

    const renderImage = () => {
        return (
            <div className="max-w-5xl mx-auto flex flex-col items-center my-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
                    <img src={file.content} alt={file.title} className="max-w-full max-h-[70vh] rounded-lg object-contain shadow-inner" />
                </div>
                <p className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">{file.title} (Vollbildvorschau)</p>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex justify-center">
            {file.fileExtension === 'PDF' && renderPDF()}
            {file.fileExtension === 'XLSX' && renderXLSX()}
            {(file.fileExtension === 'DOCX' || file.fileExtension === 'TXT') && renderText()}
            {(file.fileExtension === 'PNG' || file.fileExtension === 'JPG') && renderImage()}
        </div>
    );
};
