
import { DocumentTemplate } from '../types';

let TEMPLATE_STORAGE: DocumentTemplate[] = [
    {
        id: 'tpl-free',
        name: 'Freies Dokument (Leerblatt)',
        description: 'Standardmäßiger Texteditor für Berichte und Vermerke.',
        type: 'FREE',
        icon: 'article'
    },
    {
        id: 'tpl-cost',
        name: 'Kostenerfassung',
        description: 'Tabellarische Erfassung von Auslagen und Kosten.',
        type: 'COSTS',
        icon: 'euro'
    },
    {
        id: 'tpl-custom-audit',
        name: 'Vernehmungsprotokoll (Einfach)',
        description: 'Standardvorlage für Zeugenvernehmung.',
        type: 'CUSTOM',
        icon: 'record_voice_over',
        blocks: [
            { id: 'b1', type: 'TEXT', content: 'Vernehmungsniederschrift\n\nOrt: Dienststelle 12, Musterstadt\nDatum: ______________' },
            { id: 'b2', type: 'INPUT', content: 'Name des Zeugen' },
            { id: 'b3', type: 'INPUT', content: 'Belehrt gem. StPO?' },
            { id: 'b4', type: 'TEXT', content: 'Zur Sache:\n\n' }
        ]
    }
];

export const getTemplates = () => TEMPLATE_STORAGE;

export const addTemplate = (template: DocumentTemplate) => {
    TEMPLATE_STORAGE = [...TEMPLATE_STORAGE, template];
};
