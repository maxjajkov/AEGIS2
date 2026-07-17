
import React, { useState } from 'react';
import { Location, DetailViewMode } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';
import { NetworkGraph } from '../shared/NetworkGraph';
import { LocationSearchModal } from '../shared/LocationSearchModal';

interface LocationDetailProps {
  location: Location;
  onUpdate?: (loc: Location) => void;
  onDelete?: () => void;
  onAnalyze?: (type: 'SPELLING' | 'PLAUSIBILITY') => void;
}

export const LocationDetail: React.FC<LocationDetailProps> = ({ location, onUpdate, onDelete, onAnalyze }) => {
  const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const handleChange = (field: keyof Location, value: any) => {
    if (onUpdate) {
      onUpdate({ ...location, [field]: value });
    }
  };

  const handleDeleteClick = () => {
      if (onDelete && confirm('Wollen Sie diese Örtlichkeit wirklich unwiderruflich löschen?')) {
          onDelete();
      }
  };

  const handleLocationSelect = (locResult: any) => {
      if (onUpdate) {
          onUpdate({
              ...location,
              ...locResult
          });
      }
      setIsLocationModalOpen(false);
  };

  const getMapUrl = () => {
      if (location.captureMode === 'network') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Autobahn_A_40_Duisburg.jpg/640px-Autobahn_A_40_Duisburg.jpg';
      if (location.captureMode === 'internet') return '';
      return 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPuF26oSaxFnHSkZhE-Q82aOXAszFnmxcTXhgSWR5d-9manoaDUaw5oyvo3TzRdkVbU5kHFNAZcMJHgHEO9BrfptVxmTjEceDlGOanzupLOcxaW9j6vjnIrcpMw197f90RkhPIiNCYk3Llq_Ye-UjWp3v2k3HtP9RynYgbfGPFxElS2h-V2rCdjJRv5p4Df3Vdn33zE_cpfAhGCCwUSMJf2Wnq9FdBIUXkoejoZi2P70BR7nxEoSewCCEUcpGm85pmTthcfrDm39Bi';
  };

  const getCurrentCoords = () => {
      handleChange('xCoord', '51.2277');
      handleChange('yCoord', '6.7735');
  };

  const renderContent = () => {
      if (viewMode === 'document') return <DocumentView entity={location} type="Ort" />;
      if (viewMode === 'graph') return <NetworkGraph currentEntity={location} connections={[]} availablePeople={[]} availableItems={[]} availableInstitutions={[]} />;

      return (
          <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-4 space-y-6">
                  {location.captureMode !== 'internet' ? (
                      <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                        <div className="h-64 relative bg-gray-200">
                             <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${getMapUrl()}')` }}></div>
                             <div className="absolute inset-0 bg-black/10"></div>
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                 <span className="material-symbols-outlined text-red-600 text-5xl drop-shadow-lg fill">location_on</span>
                             </div>
                        </div>
                        <div className="p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-green-600 text-lg">check_circle</span>
                                <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Geodaten validiert</span>
                            </div>
                            <button className="text-[10px] font-bold text-primary hover:underline">KARTE VERGRÖSSERN</button>
                        </div>
                      </div>
                  ) : (
                      <div className="bg-white dark:bg-gray-900 border border-purple-200 p-8 rounded-xl shadow-sm text-center flex flex-col items-center">
                          <div className="size-20 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mb-4">
                              <span className="material-symbols-outlined text-4xl">language</span>
                          </div>
                          <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-tight">Internet-Lokalität</h3>
                          <p className="text-xs text-gray-500 mt-2">Virtuelle Örtlichkeit (URL/IP)</p>
                      </div>
                  )}
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-5 text-white">
                      <div className="flex justify-between items-start mb-4">
                          <h3 className="text-xs font-bold uppercase tracking-widest opacity-80">Umgebungsinfos</h3>
                          <span className="material-symbols-outlined">cloud</span>
                      </div>
                      <div className="flex items-end gap-2 mb-2">
                          <span className="text-4xl font-bold">14°C</span>
                          <span className="text-sm opacity-90 mb-1">Stark bewölkt</span>
                      </div>
                  </div>
              </div>
              <div className="col-span-12 lg:col-span-8 space-y-6">
                  <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden p-6 space-y-6">
                       <div className="grid grid-cols-2 gap-6">
                           <div className="col-span-2">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Objekt / Bezeichnung</label>
                              <input 
                                type="text" 
                                value={location.name} 
                                onChange={(e) => handleChange('name', e.target.value)}
                                className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                              />
                           </div>
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Art der Örtlichkeit</label>
                              <select value={location.locationType || ''} onChange={(e) => handleChange('locationType', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 rounded-lg">
                                  <option value="">Wählen...</option>
                                  <option>Wohnhaus</option>
                                  <option>Öffentlicher Platz</option>
                                  <option>Verkehrsweg</option>
                                  <option>Server / Host</option>
                                  <option>Social Media</option>
                              </select>
                           </div>
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Erfassungsart</label>
                              <div className="relative">
                                  <select value={location.captureMode || 'address'} onChange={(e) => handleChange('captureMode', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 rounded-lg appearance-none">
                                      <option value="address">Adresse</option>
                                      <option value="network">Straßennetz</option>
                                      <option value="coordinate">Koordinate</option>
                                      <option value="internet">Internet</option>
                                  </select>
                                  <span className="material-symbols-outlined absolute right-2 top-2.5 text-gray-400 pointer-events-none text-lg">expand_more</span>
                              </div>
                           </div>
                       </div>
                       <div className="h-px bg-gray-100 dark:bg-gray-800"></div>
                       {(!location.captureMode || location.captureMode === 'address') && (
                           <div className="grid grid-cols-6 gap-6 animate-in fade-in slide-in-from-left-2 duration-300 relative">
                               <button onClick={() => setIsLocationModalOpen(true)} className="absolute -top-3 right-0 text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><span className="material-symbols-outlined text-sm">search</span> ADRESSE SUCHEN</button>
                               <div className="col-span-4"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Straße</label><input type="text" value={location.street || ''} onChange={e => handleChange('street', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" /></div>
                               <div className="col-span-2"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Nr.</label><input type="text" value={location.houseNumber || ''} onChange={e => handleChange('houseNumber', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" /></div>
                               <div className="col-span-2"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">PLZ</label><input type="text" value={location.zip || ''} onChange={e => handleChange('zip', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" /></div>
                               <div className="col-span-4"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Stadt</label><input type="text" value={location.city || ''} onChange={e => handleChange('city', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" /></div>
                           </div>
                       )}
                       {location.captureMode === 'network' && (
                           <div className="grid grid-cols-6 gap-6 animate-in fade-in slide-in-from-left-2 duration-300">
                               <div className="col-span-2"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Straßenart</label><select value={location.roadType || ''} onChange={(e) => handleChange('roadType', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 rounded-lg"><option value="">Wählen...</option><option value="BAB">BAB</option><option value="B">B</option><option value="L">L</option><option value="K">K</option></select></div>
                               <div className="col-span-2"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Nummer</label><input type="text" value={location.roadNumber || ''} onChange={(e) => handleChange('roadNumber', e.target.value)} className="w-full text-sm font-medium py-2 px-3 bg-white border border-gray-200 rounded-lg" /></div>
                               <div className="col-span-2"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Kilometer</label><input type="text" value={location.kilometer || ''} onChange={(e) => handleChange('kilometer', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" /></div>
                           </div>
                       )}
                       {location.captureMode === 'coordinate' && (
                           <div className="grid grid-cols-6 gap-6 animate-in zoom-in-95 duration-200">
                               <div className="col-span-6 flex justify-end"><button onClick={getCurrentCoords} className="text-xs flex items-center gap-1 text-primary hover:bg-primary/5 px-2 py-1 rounded transition-colors"><span className="material-symbols-outlined text-sm">my_location</span> Aktuell</button></div>
                               <div className="col-span-3"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">X (Lat)</label><input type="text" value={location.xCoord || ''} onChange={(e) => handleChange('xCoord', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg font-mono" /></div>
                               <div className="col-span-3"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Y (Long)</label><input type="text" value={location.yCoord || ''} onChange={(e) => handleChange('yCoord', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg font-mono" /></div>
                           </div>
                       )}
                       {location.captureMode === 'internet' && (
                           <div className="grid grid-cols-6 gap-6 animate-in fade-in duration-300">
                               <div className="col-span-3"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Plattform</label><input type="text" value={location.platform || ''} onChange={e => handleChange('platform', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg" placeholder="z.B. Facebook" /></div>
                               <div className="col-span-3"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">IP-Adresse</label><input type="text" value={location.ipAddress || ''} onChange={e => handleChange('ipAddress', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg font-mono" /></div>
                               <div className="col-span-6"><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">URL / Link</label><input type="text" value={location.url || ''} onChange={e => handleChange('url', e.target.value)} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 rounded-lg font-mono" placeholder="https://..." /></div>
                           </div>
                       )}
                       <div className="h-px bg-gray-100 dark:bg-gray-800"></div>
                       <div className="grid grid-cols-1">
                           <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Beschreibung</label>
                              <textarea value={location.description || ''} onChange={(e) => handleChange('description', e.target.value)} rows={3} className="w-full text-sm font-medium py-2 px-3 border border-gray-200 dark:border-gray-700 rounded-lg" placeholder="Besonderheiten..." />
                           </div>
                       </div>
                  </div>
              </div>

              <LocationSearchModal isOpen={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} onSelect={handleLocationSelect} initialQuery={`${location.street || ''} ${location.city || ''}`} />
          </div>
      );
  }

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
        <div className="px-8 pt-6 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Örtlichkeit: {location.name || '(Neu)'}</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-teal-100 text-teal-700 uppercase">
                    {location.captureMode}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">ID: <span className="font-mono text-gray-900 dark:text-gray-300">NRW-L-{location.id}</span></p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 border bg-white rounded-lg text-xs font-bold">Abbrechen</button>
              <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">save</span> SPEICHERN
              </button>
            </div>
          </div>
        </div>
        <div className="px-8 mt-4">
            <div className="mb-6"><ActionToolbar activeViewMode={viewMode} onViewModeChange={setViewMode} onAnalyze={onAnalyze} /></div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">{renderContent()}</div>
    </section>
  );
};
