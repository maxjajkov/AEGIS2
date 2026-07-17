
import React, { useState, useMemo } from 'react';
import { FileEntry, FILESYSTEM_DATA } from './TemplateEntries';
import { DocumentViewer } from '../../shared/DocumentViewer';
import { ActionToolbar } from '../../shared/ActionToolbar';

type SortMode = 'NAME' | 'DATE' | 'SIZE';
type ViewMode = 'GRID' | 'LIST';

export const Templates: React.FC = () => {
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('GRID');
    const [sortBy, setSortBy] = useState<SortMode>('NAME');
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);

    const currentFolder = FILESYSTEM_DATA.find(f => f.id === currentFolderId);
    
    // Breadcrumbs logic
    const breadcrumbs = useMemo(() => {
        const path = [];
        let curr = currentFolder;
        while (curr) {
            path.unshift(curr);
            curr = FILESYSTEM_DATA.find(f => f.id === curr?.parentId);
        }
        return path;
    }, [currentFolder]);

    const items = useMemo(() => {
        let filtered = FILESYSTEM_DATA.filter(item => {
            if (searchQuery) {
                return item.title.toLowerCase().includes(searchQuery.toLowerCase());
            }
            return item.parentId === currentFolderId;
        });

        filtered = filtered.sort((a, b) => {
            if (a.type !== b.type) {
                return a.type === 'FOLDER' ? -1 : 1;
            }

            let comp = 0;
            if (sortBy === 'NAME') comp = a.title.localeCompare(b.title);
            if (sortBy === 'DATE') comp = a.date.split('.').reverse().join('-').localeCompare(b.date.split('.').reverse().join('-'));
            if (sortBy === 'SIZE') comp = (a.sizeBytes || 0) - (b.sizeBytes || 0);

            return sortAsc ? comp : -comp;
        });

        return filtered;
    }, [currentFolderId, searchQuery, sortBy, sortAsc]);

    const folders = items.filter(i => i.type === 'FOLDER');
    const files = items.filter(i => i.type === 'FILE');

    const handleSort = (mode: SortMode) => {
        if (sortBy === mode) setSortAsc(!sortAsc);
        else {
            setSortBy(mode);
            setSortAsc(true);
        }
    };

    const handleItemClick = (item: FileEntry) => {
        if (item.type === 'FOLDER') {
            setCurrentFolderId(item.id);
        } else {
            setSelectedFile(item);
        }
    };

    const getFileIcon = (item: FileEntry) => {
        if (item.type === 'FOLDER') return { icon: 'folder', color: 'text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' };
        switch(item.fileExtension) {
            case 'PDF': return { icon: 'picture_as_pdf', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' };
            case 'DOCX': return { icon: 'description', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' };
            case 'XLSX': return { icon: 'table_view', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' };
            case 'JPG': 
            case 'PNG': return { icon: 'image', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' };
            case 'TXT': return { icon: 'text_snippet', color: 'text-gray-500', bg: 'bg-gray-50 dark:bg-gray-800' };
            default: return { icon: 'insert_drive_file', color: 'text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800' };
        }
    };

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative font-sans">
            {/* Header Section */}
            <div className="shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm z-10">
                {/* 1. Title & Global Actions */}
                <div className="px-8 pt-6 pb-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                                <span className="material-symbols-outlined text-gray-700 dark:text-gray-300">topic</span>
                                Dienststellen-Laufwerk
                            </h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5 ml-9">Zentrales Repository (S:) // Dienststelle 12</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {!selectedFile && (
                            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                                <button onClick={() => setViewMode('GRID')} className={`p-1.5 rounded-md transition-all flex items-center justify-center ${viewMode === 'GRID' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Kachelansicht"><span className="material-symbols-outlined text-lg">grid_view</span></button>
                                <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md transition-all flex items-center justify-center ${viewMode === 'LIST' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`} title="Listenansicht"><span className="material-symbols-outlined text-lg">view_list</span></button>
                            </div>
                        )}
                        <button className="px-4 py-2 bg-gray-900 dark:bg-white dark:text-gray-900 text-white text-xs font-bold rounded-lg hover:opacity-90 shadow-md flex items-center gap-2 transition-all active:scale-95">
                            <span className="material-symbols-outlined text-lg">upload_file</span>
                            HOCHLADEN
                        </button>
                    </div>
                </div>

                {/* 2. Action Toolbar - Positioned ABOVE navigation */}
                <div className="px-8 pb-3 no-print">
                    <ActionToolbar>
                        {selectedFile ? (
                            <div className="flex items-center gap-4 animate-in fade-in slide-in-from-left-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-r pr-4 border-gray-200 dark:border-gray-700">Aktionen:</span>
                                <button className="flex items-center gap-2 px-3 py-1 bg-primary text-white rounded-lg text-[10px] font-bold uppercase shadow-sm">
                                    <span className="material-symbols-outlined text-sm">edit</span> Bearbeiten
                                </button>
                                <button className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-[10px] font-bold uppercase">
                                    <span className="material-symbols-outlined text-sm">send</span> Versenden
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Laufwerk-Modus</span>
                            </div>
                        )}
                    </ActionToolbar>
                </div>

                {/* 3. Navigation & Search (Appearance remains consistent) */}
                <div className="px-8 py-3 bg-gray-50/50 dark:bg-gray-800/30 flex items-center gap-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-1 text-sm flex-1 overflow-hidden">
                        <button onClick={() => { setCurrentFolderId(null); setSelectedFile(null); setSearchQuery(''); }} className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${!currentFolderId && !selectedFile ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500'}`}><span className="material-symbols-outlined text-lg">home_storage</span>Root</button>
                        {breadcrumbs.map((folder, idx) => (
                            <React.Fragment key={folder.id}>
                                <span className="text-gray-300">/</span>
                                <button 
                                    onClick={() => { setCurrentFolderId(folder.id); setSelectedFile(null); }} 
                                    className={`px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors truncate max-w-[150px] ${(idx === breadcrumbs.length - 1) && !selectedFile ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500'}`}
                                >
                                    {folder.title}
                                </button>
                            </React.Fragment>
                        ))}
                        {selectedFile && (
                            <React.Fragment>
                                <span className="text-gray-300">/</span>
                                <span className="px-2 py-1 font-bold text-primary truncate max-w-[200px] flex items-center gap-1">
                                    <span className="material-symbols-outlined text-sm">description</span>
                                    {selectedFile.title}
                                </span>
                            </React.Fragment>
                        )}
                    </div>
                    
                    {!selectedFile ? (
                        <div className="flex items-center gap-4 animate-in fade-in duration-200">
                            <div className="relative w-64">
                                <span className="material-symbols-outlined absolute left-3 top-1.5 text-gray-400 text-lg">search</span>
                                <input type="text" className="w-full pl-9 pr-4 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" placeholder="Suchen..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase">Sortieren:</span>
                                <select className="bg-transparent border-none text-xs font-bold text-gray-600 dark:text-gray-300 focus:ring-0 cursor-pointer hover:text-primary" value={sortBy} onChange={(e) => handleSort(e.target.value as SortMode)}>
                                    <option value="NAME">Name</option>
                                    <option value="DATE">Datum</option>
                                    <option value="SIZE">Größe</option>
                                </select>
                                <button onClick={() => setSortAsc(!sortAsc)} className="text-gray-400 hover:text-primary transition-colors"><span className="material-symbols-outlined text-sm">{sortAsc ? 'arrow_upward' : 'arrow_downward'}</span></button>
                            </div>
                        </div>
                    ) : (
                        /* Empty placeholder for search area when a file is selected to maintain layout height */
                        <div className="w-64 h-8"></div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-900">
                {selectedFile ? (
                    <div className="animate-in fade-in zoom-in-95 duration-300 flex flex-col h-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800">
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                            <DocumentViewer file={selectedFile} />
                        </div>
                    </div>
                ) : (
                    <>
                        {folders.length > 0 && !searchQuery && (
                            <div className="mb-8">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2"><span className="material-symbols-outlined text-sm">folder</span> Ordner</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                                    {folders.map(folder => (
                                        <div key={folder.id} onClick={() => handleItemClick(folder)} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:shadow-md hover:border-primary/30 hover:bg-primary/5 transition-all group">
                                            <div className="size-10 bg-amber-100 dark:bg-amber-900/30 text-amber-500 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"><span className="material-symbols-outlined fill">folder</span></div>
                                            <div className="min-w-0"><div className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate group-hover:text-primary transition-colors">{folder.title}</div><div className="text-[10px] text-gray-400">{folder.date}</div></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(files.length > 0 || (searchQuery && items.length > 0)) && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2"><span className="material-symbols-outlined text-sm">description</span> Dateien</h3>
                                {viewMode === 'GRID' ? (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                                        {files.map(file => {
                                            const style = getFileIcon(file);
                                            return (
                                                <div key={file.id} onClick={() => handleItemClick(file)} className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm hover:shadow-lg hover:border-primary/40 hover:-translate-y-1 transition-all cursor-pointer flex flex-col relative">
                                                    {file.isFavorite && <div className="absolute top-2 right-2 text-amber-400"><span className="material-symbols-outlined text-sm fill">star</span></div>}
                                                    <div className="flex justify-center mb-4"><div className={`size-16 rounded-2xl flex items-center justify-center ${style.bg} ${style.color} group-hover:shadow-inner transition-all`}><span className="material-symbols-outlined text-4xl">{style.icon}</span></div></div>
                                                    <div className="flex-1 min-w-0 text-center"><h4 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 mb-1 group-hover:text-primary transition-colors break-words" title={file.title}>{file.title}</h4></div>
                                                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-between items-end text-[9px] text-gray-400 font-medium"><div className="flex flex-col text-left"><span>{file.fileExtension}</span><span>{file.size}</span></div><span>{file.date}</span></div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 font-bold uppercase border-b border-gray-200 dark:border-gray-700">
                                                <tr><th className="px-4 py-3 w-10"></th><th className="px-4 py-3">Name</th><th className="px-4 py-3 w-32">Änderungsdatum</th><th className="px-4 py-3 w-24">Typ</th><th className="px-4 py-3 w-24 text-right">Größe</th><th className="px-4 py-3 w-32">Autor</th><th className="px-4 py-3 w-16"></th></tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                {files.map(file => {
                                                    const style = getFileIcon(file);
                                                    return (
                                                        <tr key={file.id} onClick={() => handleItemClick(file)} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group">
                                                            <td className="px-4 py-2"><span className={`material-symbols-outlined text-lg ${style.color}`}>{style.icon}</span></td>
                                                            <td className="px-4 py-2 font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">{file.title}{file.isFavorite && <span className="ml-2 text-amber-400 material-symbols-outlined text-xs align-middle fill">star</span>}</td>
                                                            <td className="px-4 py-2 text-gray-500 font-mono">{file.date}</td>
                                                            <td className="px-4 py-2 text-gray-500">{file.fileExtension}</td>
                                                            <td className="px-4 py-2 text-gray-500 text-right font-mono">{file.size}</td>
                                                            <td className="px-4 py-2 text-gray-500">{file.author}</td>
                                                            <td className="px-4 py-2 text-right"><button className="text-gray-300 hover:text-primary transition-colors"><span className="material-symbols-outlined text-lg">download</span></button></td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {items.length === 0 && (
                            <div className="py-20 text-center text-gray-400">
                                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">folder_open</span>
                                <p className="text-sm font-medium">Dieser Ordner ist leer.</p>
                                {searchQuery && <p className="text-xs mt-1">Keine Ergebnisse für Ihre Suche.</p>}
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="px-8 py-2 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400 shrink-0">
                <div className="flex gap-4">
                    {selectedFile ? (
                        <span>Betrachtungsmodus: {selectedFile.title}</span>
                    ) : (
                        <><span>{folders.length} Ordner</span><span>{files.length} Dateien</span></>
                    )}
                </div>
                <div>Letzte Synchronisation: Gerade eben</div>
            </div>
        </section>
    );
};
