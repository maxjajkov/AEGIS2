
import React, { useState } from 'react';
import { Case, CaseView, SubViewType, Person, Item, Location, Institution, Event, Evidence, Connection } from '../../../types';
import { Sidebar } from '../../layout/Sidebar';
import { CaseDetail } from '../../case/CaseDetail';
import { PersonDetail } from '../../entities/PersonDetail';
import { ItemDetail } from '../../entities/ItemDetail';
import { LocationDetail } from '../../entities/LocationDetail';
import { InstitutionDetail } from '../../entities/InstitutionDetail';
import { EventDetail } from '../../entities/EventDetail';

interface TrainingSandboxProps {
    onExit: () => void;
}

// Initial Empty Case for Sandbox
const INITIAL_SANDBOX_CASE: Case = {
    id: 'sandbox-1',
    number: '2024-TRAINING-SANDBOX',
    delict: 'Übungsvorgang (Leer)',
    delictIcon: 'science',
    status: 'In Bearbeitung',
    statusColor: 'yellow',
    agent: 'Lernender',
    priority: 'Normal',
    lastUpdate: 'Gerade eben',
    location: { street: '', zip: '', city: '' },
    people: [], items: [], locations: [], institutions: [], events: [], evidence: [], traces: [], documents: [], connections: [], seizures: []
};

export const TrainingSandbox: React.FC<TrainingSandboxProps> = ({ onExit }) => {
    const [caseData, setCaseData] = useState<Case>(INITIAL_SANDBOX_CASE);
    const [activeView, setActiveView] = useState<CaseView>({ type: 'base' });

    // --- Data Management Helpers (Simplified for Sandbox) ---

    const updateCase = (updated: Case) => {
        setCaseData(updated);
    };

    const handleNavigate = (type: SubViewType, id?: string) => {
        setActiveView({ type, id });
    };

    const handleAddElement = (type: string, subtype?: string) => {
        const newId = `sb-${Date.now()}`;
        let updated = { ...caseData };
        let targetView: CaseView = { type: 'base' };

        if (type === 'person') {
            const p: Person = { id: newId, firstName: '', lastName: '', role: 'Beschuldigter', roleShort: 'B', roleColor: 'red', status: 'Neu', collectionMethod: 'offen' };
            updated.people = [...(updated.people || []), p];
            targetView = { type: 'person', id: newId };
        } else if (type === 'item') {
            const i: Item = { id: newId, name: '', category: (subtype as any) || 'Sonstiges', categoryShort: 'S', categoryColor: 'gray', type: '', description: '', status: 'Erfasst', collectionMethod: 'offen' };
            updated.items = [...(updated.items || []), i];
            targetView = { type: 'item', id: newId };
        } else if (type === 'location') {
            const l: Location = { id: newId, name: '', captureMode: 'address' };
            updated.locations = [...(updated.locations || []), l];
            targetView = { type: 'location', id: newId };
        } else if (type === 'event') {
            // Fix: Changed invalid EventType 'Anlass' to 'Allgemeines Ereignis'
            const e: Event = { id: newId, type: 'Allgemeines Ereignis', title: '', date: '', time: '', description: '' };
            updated.events = [...(updated.events || []), e];
            targetView = { type: 'event', id: newId };
        } else if (type === 'institution') {
            const inst: Institution = { id: newId, name: '', type: '', role: '' };
            updated.institutions = [...(updated.institutions || []), inst];
            targetView = { type: 'institution', id: newId };
        }

        setCaseData(updated);
        setActiveView(targetView);
    };

    const handleEntityUpdate = (key: keyof Case, entity: any) => {
        const list = (caseData[key] as any[]) || [];
        const updatedList = list.map(e => e.id === entity.id ? entity : e);
        updateCase({ ...caseData, [key]: updatedList });
    };

    const handleAddConnection = (fromId: string, toId: string, type: string) => {
        const newConn: Connection = { id: `c-${Date.now()}`, fromId, toId, type };
        updateCase({ ...caseData, connections: [...(caseData.connections || []), newConn] });
    };

    // --- Content Rendering ---

    const renderContent = () => {
        if (activeView.type === 'base') {
            return <CaseDetail data={caseData} onUpdate={updateCase} />;
        }
        
        const id = activeView.id;
        if (!id) return <div>Bitte wählen Sie ein Element aus.</div>;

        if (activeView.type === 'person') {
            const p = caseData.people?.find(x => x.id === id);
            if (p) return <PersonDetail 
                person={p} 
                caseData={caseData}
                availablePeople={caseData.people || []} 
                availableItems={caseData.items || []} 
                availableInstitutions={caseData.institutions || []}
                connections={caseData.connections || []}
                onUpdate={(up) => handleEntityUpdate('people', up)}
                onUpdateCase={updateCase}
                onAddConnection={handleAddConnection}
            />;
        }
        if (activeView.type === 'item') {
            const i = caseData.items?.find(x => x.id === id);
            if (i) return <ItemDetail 
                item={i} 
                caseData={caseData}
                availablePeople={caseData.people || []} 
                connections={caseData.connections || []}
                onUpdate={(up) => handleEntityUpdate('items', up)}
                onUpdateCase={updateCase}
                onAddConnection={handleAddConnection}
            />;
        }
        if (activeView.type === 'location') {
            const l = caseData.locations?.find(x => x.id === id);
            if (l) return <LocationDetail location={l} onUpdate={(up) => handleEntityUpdate('locations', up)} />;
        }
        if (activeView.type === 'institution') {
            const inst = caseData.institutions?.find(x => x.id === id);
            if (inst) return <InstitutionDetail 
                institution={inst} 
                caseData={caseData}
                availablePeople={caseData.people || []}
                availableItems={caseData.items || []}
                availableInstitutions={caseData.institutions || []}
                connections={caseData.connections || []}
                onUpdate={(up) => handleEntityUpdate('institutions', up)}
                onUpdateCase={updateCase}
                onAddConnection={handleAddConnection}
            />;
        }
        if (activeView.type === 'event') {
            const e = caseData.events?.find(x => x.id === id);
            if (e) return <EventDetail 
                event={e} 
                caseData={caseData}
                onUpdate={(up) => handleEntityUpdate('events', up)} 
                onUpdateCase={updateCase}
            />;
        }

        return <div className="p-8 text-center text-gray-400">Ansicht für diesen Typ in der Sandbox noch nicht vollständig implementiert.</div>;
    };

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background-light dark:bg-background-dark animate-in zoom-in-95 duration-300">
            {/* Warning Banner */}
            <div className="h-14 bg-yellow-400 text-yellow-900 flex items-center justify-between px-6 shadow-md shrink-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="size-8 bg-yellow-500/20 rounded-lg flex items-center justify-center border-2 border-yellow-900/10">
                        <span className="material-symbols-outlined text-xl">science</span>
                    </div>
                    <div>
                        <h2 className="text-sm font-black uppercase tracking-widest leading-none">Trainings-Umgebung (Sandbox)</h2>
                        <p className="text-[10px] font-bold opacity-70">Daten werden nicht dauerhaft gespeichert.</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full border border-white/10 hidden md:inline-block">
                        Simulation aktiv
                    </span>
                    <button 
                        onClick={onExit}
                        className="bg-yellow-900 text-white hover:bg-black px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors flex items-center gap-2 shadow-sm"
                    >
                        <span className="material-symbols-outlined text-sm">logout</span>
                        Training Beenden
                    </button>
                </div>
            </div>

            {/* Main Workspace - Reusing existing Layout Components */}
            <div className="flex-1 flex overflow-hidden">
                <Sidebar 
                    caseData={caseData}
                    activeView={activeView}
                    onNavigate={(v) => handleNavigate(v.type, v.id)}
                    onAddElement={handleAddElement}
                />
                
                <div className="flex-1 flex flex-col overflow-hidden bg-gray-50/50 dark:bg-black/20">
                     {renderContent()}
                </div>
            </div>
        </div>
    );
};
