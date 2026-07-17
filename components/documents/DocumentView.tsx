
import React, { Suspense } from 'react';
import { Person, Item, Institution, Connection, Case, Location, Event, Evidence, Trace, Document, DocumentReference, Seizure, Dispatch } from '../../types';
import { DispatchOfficialLayout } from './layouts/DispatchOfficialLayout';
import { DispatchPrivateLayout } from './layouts/DispatchPrivateLayout';

// Lazy load CaseFilePreview to prevent circular dependency
const CaseFilePreview = React.lazy(() => import('../case/CaseFilePreview').then(module => ({ default: module.CaseFilePreview })));

interface DocumentViewProps {
  entity?: Person | Item | Institution | Case | Location | Event | Evidence | Trace | Document | Seizure | Dispatch;
  listData?: any[]; 
  type: string; 
  caseData?: Case; 
  connections?: Connection[];
  availablePeople?: Person[];
  availableItems?: Item[];
  availableInstitutions?: Institution[];
  embedded?: boolean;
}

// Simulierter Barcode
const Barcode = ({ value }: { value: string }) => {
  return (
    <div className="flex flex-col items-center">
      <div className="h-8 flex items-stretch gap-[1px] overflow-hidden w-48">
        {value.split('').map((char, i) => {
          const width = (char.charCodeAt(0) % 3) + 1;
          return (
             <React.Fragment key={i}>
                <div style={{ width: width + 'px', backgroundColor: 'black' }}></div>
                <div style={{ width: '1px', backgroundColor: 'white' }}></div>
             </React.Fragment>
          )
        })}
        {/* Fill rest randomly */}
        {[...Array(20)].map((_, i) => (
             <div key={`fill-${i}`} style={{ width: ((i%3)+1) + 'px', backgroundColor: i%2===0 ? 'black':'white' }}></div>
        ))}
      </div>
      <span className="font-mono text-[8px] mt-0.5 tracking-[0.2em]">{value}</span>
    </div>
  );
};

const ignoredKeys = [
  'id', 'roleColor', 'categoryColor', 'statusColor', 'collectionMethod', 'collectionLocked', 
  'delictIcon', 'priorityIcon', 'roleShort', 'categoryShort', 'categoryColor', 
  '_type', '_label', '_sub', 'connections', 'people', 'items', 'locations', 'institutions', 'events', 'evidence', 'traces',
  'agentAccess', 'stationAccess', 'accessList', 'accessListType', 'isLocked', 'globalCollectionMethod',
  'references', 'sachverhalt', 'tattagFromDate', 'tattagFromTime', 'tattagToDate', 'tattagToTime', 'data', 'entityType', 'roleInDoc',
  'seizures', 'caseFiles', 'dispatches', 'title', 'signedAt', 'signedBy', 'participants', 'objects'
];

const getFieldConfig = (key: string) => {
    let label = key.charAt(0).toUpperCase() + key.slice(1);
    let colSpan = 'col-span-4'; // Default to 3 columns (out of 12)

    switch (key) {
        case 'firstName': label = 'Vorname'; break;
        case 'lastName': label = 'Nachname'; break;
        case 'birthName': label = 'Geburtsname'; break;
        case 'birthDate': label = 'Geburtsdatum'; break;
        case 'birthPlace': label = 'Geburtsort'; break;
        case 'birthCountry': label = 'Geburtsland'; break;
        case 'nationality': label = 'Staatsangehörigkeit'; break;
        case 'job': label = 'Beruf'; break;
        case 'address': label = 'Anschrift'; colSpan = 'col-span-8'; break;
        case 'contact': label = 'Kontakt'; colSpan = 'col-span-8'; break;
        case 'description': label = 'Beschreibung'; colSpan = 'col-span-12'; break;
        case 'name': label = 'Bezeichnung'; colSpan = 'col-span-8'; break;
        case 'category': label = 'Kategorie'; break;
        case 'type': label = 'Typ'; break;
        case 'serialNumber': label = 'Seriennummer / IMEI'; break;
        case 'value': label = 'Zeitwert'; break;
        case 'status': label = 'Status'; break;
        case 'role': label = 'Rolle'; break;
        case 'location': label = 'Lagerort / Fundort'; colSpan = 'col-span-8'; break;
        case 'contactPerson': label = 'Ansprechpartner'; break;
        case 'email': label = 'E-Mail'; break;
        case 'phone': label = 'Telefon'; break;
        case 'orderNumber': label = 'Lfd. Nr.'; break;
        case 'captureMode': label = 'Erfassungsart'; break;
        case 'locationType': label = 'Art d. Örtlichkeit'; break;
        case 'street': label = 'Straße'; break;
        case 'houseNumber': label = 'Hausnr.'; colSpan = 'col-span-2'; break;
        case 'zip': label = 'PLZ'; colSpan = 'col-span-2'; break;
        case 'city': label = 'Ort'; break;
        case 'date': label = 'Datum'; break;
        case 'time': label = 'Uhrzeit'; break;
        case 'title': label = 'Titel / Delikt'; colSpan = 'col-span-8'; break;
        case 'legalBasis': label = 'Rechtsgrundlage'; break;
        case 'delictCode': label = 'Code'; break;
        case 'severity': label = 'Schwere'; break;
        case 'accidentType': label = 'Unfalltyp'; break;
    }
    return { label, colSpan };
};

export const DocumentView: React.FC<DocumentViewProps> = ({ 
    entity, 
    listData,
    type, 
    caseData,
    connections = [], 
    availablePeople = [], 
    availableItems = [], 
    availableInstitutions = [],
    embedded = false
}) => {
  const currentDate = new Date().toLocaleDateString('de-DE');
  const currentTime = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  
  const isListMode = !!listData;
  const isCase = type === 'Vorgang';
  const isDocument = type === 'Dokument' || type === 'Strafanzeige' || type === 'Verkehrsunfallanzeige' || type === 'OWiAnzeige'; // All handled as Generic Document now
  const isSeizure = type === 'Sicherstellung';
  const isDispatch = type === 'Ausgang';
  const isEvent = type.startsWith('Event-');

  // --- Rendering Helpers ---

  const getListTitle = () => {
      if (type === 'person-list') return 'Personenverzeichnis';
      if (type === 'item-list') return 'Sachenverzeichnis';
      if (type === 'location-list') return 'Ortsverzeichnis';
      if (type === 'institution-list') return 'Institutionsverzeichnis';
      if (type === 'event-list') return 'Ereignisprotokoll';
      if (type === 'evidence-list') return 'Asservatenverzeichnis';
      if (type === 'trace-list') return 'Spurenbericht';
      if (type === 'document-list') return 'Dokumentenverzeichnis';
      if (type === 'seizure-list') return 'Maßnahmenjournal: Sicherstellungen';
      if (type === 'dispatch-list') return 'Ein- und Ausgangsjournal';
      return 'Verzeichnis';
  };

  const renderHeader = () => (
      <div className="flex justify-between items-end border-b-2 border-black pb-2 mb-6 shrink-0">
          <div>
              <h1 className="text-xl font-bold uppercase leading-none">Polizei NRW</h1>
              <p className="text-xs mt-1">Vorgangsbearbeitungssystem AEGIS</p>
              <p className="text-xs">Kreispolizeibehörde Musterstadt</p>
          </div>
          <div className="text-right">
              <div className="border border-black px-2 py-1 inline-block mb-1">
                  <span className="block text-[8px] uppercase">Aktenzeichen</span>
                  <span className="font-bold text-sm">
                      {isDocument && caseData ? caseData.number : (isSeizure && entity ? (entity as Seizure).az : (entity as any)?.number || (caseData ? caseData.number : '2024-NRW-DE-1234-567'))}
                  </span>
              </div>
              <p className="text-[10px]">Druck: {currentDate} | {currentTime}</p>
          </div>
      </div>
  );

  const renderFooter = (pageInfo?: string) => (
      <div className="mt-auto pt-8 border-t-2 border-black flex items-end justify-between shrink-0">
          <div className="text-[9px]">
              <p className="font-bold">Systemvermerk:</p>
              <p>Maschinell erstellt.</p>
          </div>
          
          <Barcode value={`NRW-${entity?.id || 'DOC'}`} />

          <div className="text-[9px] text-right">
              <div className="border border-black px-2 py-0.5 inline-block mb-1 bg-gray-100">
                  Sicherheitsstufe: VS-NfD
              </div>
              {pageInfo && <p>{pageInfo}</p>}
          </div>
      </div>
  );

  const Container = ({ children }: { children?: React.ReactNode }) => {
      if (embedded) return <>{children}</>;
      return (
          <div className="flex flex-col items-center gap-8 p-8 bg-gray-200 dark:bg-black/20 min-h-full overflow-auto font-arial print:p-0 print:bg-white print:block">
              {children}
          </div>
      );
  };

  // --- DISPATCH LOGIC (Ausgang) ---
  if (isDispatch && entity) {
      const d = entity as Dispatch;
      const isPrivateLayout = d.type === 'Abgabe an Privat';
      const linkedFile = caseData?.caseFiles?.find(f => f.id === d.caseFileId);
      const physicalItems = [
          ...(caseData?.items || []).filter(i => d.physicalItemIds?.includes(i.id)),
          ...(caseData?.evidence || []).filter(e => d.physicalItemIds?.includes(e.id))
      ];

      return (
          <Container>
              {isPrivateLayout ? (
                  <DispatchPrivateLayout 
                    dispatch={d} 
                    caseData={caseData!} 
                    renderHeader={renderHeader} 
                    renderFooter={renderFooter}
                    Barcode={Barcode}
                  />
              ) : (
                  <DispatchOfficialLayout 
                    dispatch={d} 
                    caseData={caseData!} 
                    physicalItems={physicalItems} 
                    linkedFile={linkedFile}
                    renderHeader={renderHeader}
                    renderFooter={renderFooter}
                    Barcode={Barcode}
                  />
              )}
          </Container>
      );
  }

  // --- GENERIC DOCUMENT LOGIC ("LEERBLATT" / Word-Style) ---
  if (isDocument && caseData) {
      const doc = entity as Document;
      
      const isCostTemplate = doc.data?.template === 'COSTS';

      return (
        <Container>
            <div className="print-page bg-white text-black shadow-lg w-[210mm] min-h-[297mm] p-[20mm] box-border relative flex flex-col font-serif">
                {renderHeader()}
                
                {/* Standardized Header Block for Generic Documents */}
                <div className="mb-6 font-sans">
                    <div className="bg-black text-white px-2 py-1 text-sm font-bold uppercase inline-block mb-2">
                        {isCostTemplate ? 'Kostenerfassung' : doc.type}
                    </div>
                    <div className="text-xs">
                        <span className="font-bold">Betreff:</span> {doc.title || doc.type}
                    </div>
                    <div className="text-xs">
                         <span className="font-bold">Vorgang:</span> {caseData.delict} ({caseData.number})
                    </div>
                    <div className="text-xs mt-1">
                        <span className="font-bold">Erstellt am:</span> {new Date(doc.createdAt).toLocaleDateString('de-DE')}
                    </div>
                </div>

                <div className="h-px bg-black mb-8"></div>
                
                {/* Content Body */}
                <div className="flex-1 text-sm leading-relaxed text-justify">
                    {isCostTemplate ? (
                        <div className="font-sans">
                            <table className="w-full border-collapse mb-8 text-xs">
                                <thead>
                                    <tr className="border-b-2 border-black">
                                        <th className="p-2 text-left w-10 font-bold uppercase">Nr.</th>
                                        <th className="p-2 text-left font-bold uppercase">Bezeichnung / Position</th>
                                        <th className="p-2 text-left font-bold uppercase">Kategorie</th>
                                        <th className="p-2 text-right font-bold uppercase">Betrag</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(doc.data?.items || []).map((item: any, idx: number) => (
                                        <tr key={idx} className="border-b border-gray-300">
                                            <td className="p-2">{idx + 1}</td>
                                            <td className="p-2">{item.desc}</td>
                                            <td className="p-2">{item.category}</td>
                                            <td className="p-2 text-right font-mono">{item.amount} €</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-gray-100 font-bold">
                                        <td colSpan={3} className="p-2 text-right uppercase border-t-2 border-black">Gesamtsumme</td>
                                        <td className="p-2 text-right font-mono border-t-2 border-black">
                                            {(doc.data?.items || []).reduce((sum: number, i: any) => sum + (parseFloat(i.amount.replace(',', '.').replace(/[^0-9.]/g, '')) || 0), 0).toFixed(2).replace('.', ',')} €
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            
                            {doc.sachverhalt && (
                                <div className="mt-8">
                                    <p className="text-[10px] font-bold uppercase mb-2">Begründung / Anmerkungen:</p>
                                    <div className="p-4 border border-black min-h-[100px] whitespace-pre-wrap">
                                        {doc.sachverhalt}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: doc.sachverhalt || '(Kein Inhalt)' }} />
                    )}
                </div>

                {/* Signature Block */}
                <div className="mt-12 mb-4 font-sans">
                    {doc.signedAt && doc.signedBy ? (
                        <div className="border-t border-black pt-2 w-1/2 ml-auto">
                            <p className="text-xs font-bold mb-1">Elektronisch signiert</p>
                            <p className="text-sm font-black uppercase">{doc.signedBy}</p>
                            <p className="text-[10px] text-gray-500">am {new Date(doc.signedAt).toLocaleString()}</p>
                            <div className="mt-2 text-[8px] font-mono text-gray-400">SIG-HASH: {doc.id.split('-').pop()?.toUpperCase() || 'INVALID'}</div>
                        </div>
                    ) : (
                        <div className="border-t border-black pt-2 w-1/2 ml-auto">
                            <p className="text-xs mb-8">Datum, Unterschrift</p>
                            <div className="border-b border-dotted border-black"></div>
                        </div>
                    )}
                </div>

                {renderFooter('Seite 1 / 1')}
            </div>
        </Container>
      );
  }

  // --- SICHERSTELLUNGSPROTOKOLL LOGIC ---
  if (isSeizure && entity) {
      const s = entity as Seizure;
      const items = listData || []; // Asservate

      return (
        <Container>
            <div className="print-page bg-white text-black shadow-lg w-[210mm] min-h-[297mm] p-[15mm] box-border relative flex flex-col">
                {renderHeader()}
                
                <div className="text-center border-b-2 border-black pb-4 mb-6">
                    <h2 className="text-2xl font-bold uppercase tracking-wide">Sicherstellungsprotokoll</h2>
                    <p className="text-sm">gemäß {s.legalBasis || 'StPO / PolG'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                    <div className="border border-black p-2">
                        <span className="block text-[10px] uppercase font-bold text-gray-500">Ort der Maßnahme</span>
                        <span>{s.location}</span>
                    </div>
                    <div className="border border-black p-2">
                        <span className="block text-[10px] uppercase font-bold text-gray-500">Datum / Uhrzeit</span>
                        <span>{s.date}, {s.time} Uhr</span>
                    </div>
                    <div className="border border-black p-2">
                        <span className="block text-[10px] uppercase font-bold text-gray-500">Durchsuchender Beamter</span>
                        <span>{s.official}</span>
                    </div>
                    <div className="border border-black p-2">
                        <span className="block text-[10px] uppercase font-bold text-gray-500">Zeuge / Inhaber</span>
                        <span>{s.witness || '-'}</span>
                    </div>
                    <div className="col-span-2 border border-black p-2">
                        <span className="block text-[10px] uppercase font-bold text-gray-500">Grund der Maßnahme</span>
                        <span>{s.reason}</span>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="bg-black text-white px-2 py-1 text-xs font-bold uppercase">Verzeichnis der sichergestellten Gegenstände</div>
                    <table className="w-full text-xs border border-black mt-1">
                        <thead className="bg-gray-100 border-b border-black">
                            <tr>
                                <th className="border-r border-black px-2 py-1 w-12 text-center">Lfd. Nr.</th>
                                <th className="border-r border-black px-2 py-1">Gegenstand / Asservatenbezeichnung</th>
                                <th className="px-2 py-1 w-24 text-center">Asservaten-Nr.</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length > 0 ? items.map((item, idx) => (
                                <tr key={item.id} className="border-b border-black last:border-0">
                                    <td className="border-r border-black px-2 py-2 text-center">{idx + 1}</td>
                                    <td className="border-r border-black px-2 py-2">
                                        <span className="font-bold block">{item.name}</span>
                                        <span className="text-[10px]">{item.description}</span>
                                    </td>
                                    <td className="px-2 py-2 text-center font-mono">{item.number}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="px-2 py-8 text-center italic">Keine Gegenstände verzeichnet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-auto">
                    <p className="text-xs mb-8 text-justify">
                        Dem Betroffenen wurde der Grund der Sicherstellung bekannt gegeben. Gegen die Maßnahme kann jederzeit gerichtliche Entscheidung beantragt werden.
                    </p>
                    <div className="grid grid-cols-2 gap-16">
                        <div className="border-t border-black pt-1 text-center">
                            <p className="text-xs">Unterschrift Beamter</p>
                        </div>
                        <div className="border-t border-black pt-1 text-center">
                            <p className="text-xs">Unterschrift Betroffener / Zeuge</p>
                        </div>
                    </div>
                </div>

                {renderFooter('Seite 1 / 1')}
            </div>
        </Container>
      );
  }

  // --- STANDARD LIST / ENTITY VIEW LOGIC ---

  let itemsToPaginate: any[] = [];
  
  if (isListMode) {
      itemsToPaginate = listData || [];
  } else if (isCase) {
      const c = entity as Case;
      if (c.people) itemsToPaginate.push(...c.people.map(p => ({...p, _type: 'Person'})));
      if (c.items) itemsToPaginate.push(...c.items.map(i => ({...i, _type: 'Sache'})));
      if (c.locations) itemsToPaginate.push(...c.locations.map(l => ({...l, _type: 'Ort'})));
      if (c.institutions) itemsToPaginate.push(...c.institutions.map(i => ({...i, _type: 'Institution'})));
  } else if (isEvent) {
      const e = entity as Event;
      itemsToPaginate = [
          ...(caseData?.people?.filter(p => e.participants?.includes(p.id)).map(p => ({...p, _type: 'Beteiligte Person'})) || []),
          ...(caseData?.items?.filter(i => e.objects?.includes(i.id)).map(i => ({...i, _type: 'Involviertes Objekt'})) || [])
      ];
  } else {
      itemsToPaginate = connections.filter(c => c.fromId === entity?.id || c.toId === entity?.id);
  }

  const ITEMS_PER_PAGE_FIRST = (isListMode) ? 25 : (isEvent) ? 25 : 10; 
  const ITEMS_PER_PAGE_NEXT = 25;

  const pages = [];
  pages.push({ isFirst: true, items: itemsToPaginate.slice(0, ITEMS_PER_PAGE_FIRST) });

  let remaining = itemsToPaginate.slice(ITEMS_PER_PAGE_FIRST);
  while (remaining.length > 0) {
      pages.push({ isFirst: false, items: remaining.slice(0, ITEMS_PER_PAGE_NEXT) });
      remaining = remaining.slice(ITEMS_PER_PAGE_NEXT);
  }

  const totalPages = pages.length;

  const renderEntityDetails = () => {
      if (!entity) return null;

      // Layout for CASE
      if (isCase) {
          const c = entity as Case;
          return (
                <div className="grid grid-cols-12 bg-white">
                    <div className="col-span-12 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Delikt</div>
                        <div className="font-bold text-lg">{c.delict}</div>
                        <div className="text-xs">Code: {c.delictCode}</div>
                    </div>
                    <div className="col-span-6 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Tatort</div>
                        <div className="text-sm font-bold">{c.location?.street}, {c.location?.zip} {c.location?.city}</div>
                    </div>
                    <div className="col-span-3 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Sachbearbeiter</div>
                        <div className="text-sm">{c.agent}</div>
                    </div>
                    <div className="col-span-3 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Dienststelle</div>
                        <div className="text-sm">{c.station}</div>
                    </div>
                    <div className="col-span-12 border-r border-b border-black p-2 h-40">
                        <div className="text-[9px] text-gray-500 uppercase mb-1">Sachverhalt</div>
                        <div className="text-sm whitespace-pre-wrap">{c.description}</div>
                    </div>
                </div>
          );
      }

      // Layout for Event
      if (isEvent) {
          const e = entity as Event;
          return (
                <div className="grid grid-cols-12 bg-white">
                    <div className="col-span-12 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">{e.type}</div>
                        <div className="font-bold text-lg">{e.title}</div>
                        {e.delictCode && <div className="text-xs">Referenz: {e.delictCode}</div>}
                    </div>
                    <div className="col-span-6 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Ort</div>
                        <div className="text-sm font-bold">{e.location}</div>
                    </div>
                    <div className="col-span-3 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Datum</div>
                        <div className="text-sm font-bold">{e.date}</div>
                    </div>
                    <div className="col-span-3 border-r border-b border-black p-2">
                        <div className="text-[9px] text-gray-500 uppercase">Uhrzeit</div>
                        <div className="text-sm font-bold">{e.time}</div>
                    </div>
                    {e.legalBasis && (
                        <div className="col-span-12 border-r border-b border-black p-2">
                            <div className="text-[9px] text-gray-500 uppercase">Rechtsgrundlage</div>
                            <div className="text-sm font-bold">{e.legalBasis}</div>
                        </div>
                    )}
                    <div className="col-span-12 border-r border-b border-black p-2 h-60">
                        <div className="text-[9px] text-gray-500 uppercase mb-1">Schilderung</div>
                        <div className="text-sm whitespace-pre-wrap">{e.description}</div>
                    </div>
                </div>
          );
      }

      // Generic fallback
      return (
        <div className="grid grid-cols-12 bg-white">
             {Object.entries(entity).map(([key, value]) => {
                if (ignoredKeys.includes(key) || typeof value === 'object' || value === null) return null;
                const { label, colSpan } = getFieldConfig(key);
                return (
                    <div key={key} className={`${colSpan} border-r border-b border-black flex flex-col p-1`}>
                        <div className="text-[9px] text-gray-500 uppercase tracking-tight">{label}</div>
                        <div className="text-sm font-bold truncate">{String(value)}</div>
                    </div>
                );
            })}
        </div>
      );
  };

  const renderListTable = (items: any[]) => {
     return (
        <table className="w-full text-xs border-collapse border border-black mt-1">
            <thead className="bg-gray-100">
                <tr>
                    <th className="border border-black px-2 py-1 text-left w-10">Nr.</th>
                    <th className="border border-black px-2 py-1 text-left">Bezeichnung / Name</th>
                    <th className="border border-black px-2 py-1 text-left">Typ / Rolle</th>
                    <th className="border border-black px-2 py-1 text-left">Details / Status</th>
                </tr>
            </thead>
            <tbody>
                {items.map((item, idx) => {
                    let name = item.name || item.title || item.number || item.recipient || 'Unbekannt';
                    if (item.firstName || item.lastName) name = `${item.firstName} ${item.lastName}`;
                    
                    let subInfo = item.role || item.category || item.type || '';
                    let details = item.status || item.serialNumber || item.location || item.createdAt || '';

                    if (item._type) subInfo = item._type;

                    return (
                        <tr key={idx}>
                            <td className="border border-black px-2 py-1 text-center">{idx + 1}</td>
                            <td className="border border-black px-2 py-1 font-bold">{name}</td>
                            <td className="border border-black px-2 py-1">{subInfo}</td>
                            <td className="border border-black px-2 py-1">{details}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
     );
  };

  const renderConnectionRows = (items: Connection[]) => {
      if (!items || items.length === 0) {
          return (
              <tr>
                  <td colSpan={4} className="border border-black px-2 py-8 text-center italic text-gray-500">Keine Verknüpfungen vorhanden.</td>
              </tr>
          );
      }
      return items.map((conn, idx) => {
          const otherId = conn.fromId === entity?.id ? conn.toId : conn.fromId;
          const person = availablePeople?.find(p => p.id === otherId);
          const item = availableItems?.find(i => i.id === otherId);
          const inst = availableInstitutions?.find(i => i.id === otherId);

          let type = 'Unbekannt';
          let label = 'Unbekannt';
          let sub = '-';

          if (person) { type = 'Person'; label = `${person.firstName} ${person.lastName}`; sub = person.role; }
          else if (item) { type = 'Sache'; label = item.name; sub = item.category; }
          else if (inst) { type = 'Institution'; label = inst.name; sub = inst.type; }

          return (
              <tr key={idx}>
                  <td className="border border-black px-2 py-1">{type}</td>
                  <td className="border border-black px-2 py-1 font-bold">{label}</td>
                  <td className="border border-black px-2 py-1">{sub}</td>
                  <td className="border border-black px-2 py-1">{conn.type}</td>
              </tr>
          );
      });
  };

  return (
    <Container>
      {pages.map((page, index) => (
          <div 
            key={index}
            className="print-page bg-white text-black shadow-lg w-[210mm] min-h-[297mm] p-[15mm] box-border relative flex flex-col"
            style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
          >
            {renderHeader()}

            {page.isFirst && (
                <div className="mb-4">
                    <div className="bg-black text-white px-2 py-1 text-sm font-bold uppercase inline-block mb-2">
                        {isListMode ? getListTitle() : (isCase ? 'Vorgangsdeckblatt' : isEvent ? `Ereignis-Stammblatt: ${type.split('-')[1]}` : `Objekt-Stammblatt: ${type}`)}
                    </div>
                    {!isListMode && (
                        <div className="text-xs">
                            <span className="font-bold">ID:</span> {entity?.id}
                        </div>
                    )}
                </div>
            )}

            {page.isFirst && !isListMode && entity && (
                <div className="border-t border-l border-black mb-6">
                    <div className="bg-gray-100 border-r border-b border-black px-2 py-1 text-xs font-bold uppercase">
                        I. {isCase ? 'Vorgangsinformationen' : 'Stamm- / Sachdaten'}
                    </div>
                    {renderEntityDetails()}
                </div>
            )}

            <div className="flex-1">
                <div className="bg-black text-white px-2 py-1 text-xs font-bold uppercase mb-0 inline-block">
                    {isListMode ? `Auflistung (Seite ${index+1})` : (isCase || isEvent ? `II. Beteiligte Objekte & Personen (Seite ${index+1})` : `II. Verknüpfungen (Seite ${index+1})`)}
                </div>
                
                {isListMode || isCase || isEvent ? renderListTable(page.items) : (
                    <table className="w-full text-xs border-collapse border border-black mt-1">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="border border-black px-2 py-1 text-left w-1/6">Typ</th>
                                <th className="border border-black px-2 py-1 text-left w-1/3">Bezeichnung / Name</th>
                                <th className="border border-black px-2 py-1 text-left w-1/4">Merkmal / Rolle</th>
                                <th className="border border-black px-2 py-1 text-left w-1/4">Art der Beziehung</th>
                            </tr>
                        </thead>
                        <tbody>
                            {renderConnectionRows(page.items)}
                        </tbody>
                    </table>
                )}
            </div>

            {renderFooter(`Seite ${index + 1} / ${totalPages}`)}
          </div>
      ))}

    </Container>
  );
};
