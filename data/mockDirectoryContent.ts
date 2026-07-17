
import { CaseFileEntry } from '../types';

export const generateMockDirectoryContent = (agentName: string): CaseFileEntry[] => {
    const rootId = `folder-root-${Date.now()}`;
    const date = new Date().toLocaleDateString('de-DE');

    return [
        {
            id: rootId,
            parentId: null,
            type: 'FOLDER',
            title: 'Ermittlungs-Konvolut_Digital',
            date: date,
            author: agentName
        },
        // 01_Einsatzdokumentation
        {
            id: `folder-1-${Date.now()}`,
            parentId: rootId,
            type: 'FOLDER',
            title: '01_Einsatzdokumentation',
            date: date,
            author: agentName
        },
        {
            id: `file-1-1-${Date.now()}`,
            parentId: `folder-1-${Date.now()}`,
            type: 'FILE',
            title: 'Ersteinsatzbericht_Streife.pdf',
            date: date,
            author: 'DGL Müller',
            size: '450 KB',
            fileExtension: 'PDF'
        },
        {
            id: `file-1-2-${Date.now()}`,
            parentId: `folder-1-${Date.now()}`,
            type: 'FILE',
            title: 'Funkprotokoll_Leitstelle.txt',
            date: date,
            author: 'LZ Düsseldorf',
            size: '12 KB',
            fileExtension: 'TXT'
        },
        // 02_Beweismittel_Lichtbilder
        {
            id: `folder-2-${Date.now()}`,
            parentId: rootId,
            type: 'FOLDER',
            title: '02_Beweismittel_Lichtbilder',
            date: date,
            author: agentName
        },
        {
            id: `file-2-1-${Date.now()}`,
            parentId: `folder-2-${Date.now()}`,
            type: 'FILE',
            title: 'Tatort_Übersicht_01.jpg',
            date: date,
            author: agentName,
            size: '4.2 MB',
            fileExtension: 'JPG'
        },
        {
            id: `file-2-2-${Date.now()}`,
            parentId: `folder-2-${Date.now()}`,
            type: 'FILE',
            title: 'Spur_04_Hebelmarke.png',
            date: date,
            author: 'KTU Bauer',
            size: '2.8 MB',
            fileExtension: 'PNG'
        },
        {
            id: `file-2-3-${Date.now()}`,
            parentId: `folder-2-${Date.now()}`,
            type: 'FILE',
            title: 'Detailaufnahme_Schloss.jpg',
            date: date,
            author: agentName,
            size: '3.1 MB',
            fileExtension: 'JPG'
        },
        // 03_Berichte_Vermerke
        {
            id: `folder-3-${Date.now()}`,
            parentId: rootId,
            type: 'FOLDER',
            title: '03_Berichte_Vermerke',
            date: date,
            author: agentName
        },
        {
            id: `file-3-1-${Date.now()}`,
            parentId: `folder-3-${Date.now()}`,
            type: 'FILE',
            title: 'Zwischenbericht_Kriminalwache.docx',
            date: date,
            author: 'KHK Schmidt',
            size: '85 KB',
            fileExtension: 'DOCX'
        },
        {
            id: `file-3-2-${Date.now()}`,
            parentId: `folder-3-${Date.now()}`,
            type: 'FILE',
            title: 'Analyse_Kommunikationsdaten.xlsx',
            date: date,
            author: 'Cyber-Ermittler',
            size: '1.4 MB',
            fileExtension: 'XLSX'
        }
    ];
};
