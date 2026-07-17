import React, { useState } from 'react';

type ActivityCode = 'S' | 'W' | 'I' | 'P' | '-'; 

interface EmployeeRow {
    id: string;
    rank: string;
    name: string;
    schedule: ActivityCode[]; // Array of 24 hours
}

interface AbsentEmployee {
    id: string;
    rank: string;
    name: string;
    reason: 'Krank' | 'Urlaub' | 'Abgeordnet' | 'Fortbildung';
    from: string;
    until: string;
}

interface HandoverProtocol {
    id: string;
    time: string; // HH:MM
    group: string; // Dienstgruppe
    leader: string; // DGL
    content: string; // Editable text
}

interface LogEvent {
    id: string;
    time: string;
    category: string;
    content: string;
    author: string;
}

interface StaffMember {
    rank: string;
    name: string;
}

// Static Database
const STAFF_DATABASE: Record<string, StaffMember[]> = {
    'A': [
        { rank: 'PHK', name: 'Müller (DGL)' }, { rank: 'POK', name: 'Schmidt' }, { rank: 'POK', name: 'Schneider' },
        { rank: 'PK', name: 'Fischer' }, { rank: 'PK', name: 'Weber' }, { rank: 'POM', name: 'Meyer' },
        { rank: 'POM', name: 'Wagner' }, { rank: 'PM', name: 'Becker' }, { rank: 'KA', name: 'Schulz' }
    ],
    'B': [
        { rank: 'PHK', name: 'Hoffmann (DGL)' }, { rank: 'POK', name: 'Schäfer' }, { rank: 'POK', name: 'Koch' },
        { rank: 'PK', name: 'Bauer' }, { rank: 'PK', name: 'Richter' }, { rank: 'POM', name: 'Klein' },
        { rank: 'POM', name: 'Wolf' }, { rank: 'PM', name: 'Schröder' }, { rank: 'KA', name: 'Neumann' }
    ],
    'C': [
        { rank: 'PHK', name: 'Schwarz (DGL)' }, { rank: 'POK', name: 'Zimmermann' }, { rank: 'POK', name: 'Braun' },
        { rank: 'PK', name: 'Krüger' }, { rank: 'PK', name: 'Hofmann' }, { rank: 'POM', name: 'Hartmann' },
        { rank: 'POM', name: 'Lange' }, { rank: 'PM', name: 'Schmitt' }, { rank: 'KA', name: 'Werner' }
    ],
    'D': [
        { rank: 'PHK', name: 'Schmitz (DGL)' }, { rank: 'POK', name: 'Krause' }, { rank: 'POK', name: 'Meier' },
        { rank: 'PK', name: 'Lehmann' }, { rank: 'PK', name: 'Schmid' }, { rank: 'POM', name: 'Schulze' },
        { rank: 'POM', name: 'Maier' }, { rank: 'PM', name: 'Köhler' }, { rank: 'KA', name: 'Herrmann' }
    ],
    'E': [
        { rank: 'PHK', name: 'Walter (DGL)' }, { rank: 'POK', name: 'König' }, { rank: 'POK', name: 'Mayer' },
        { rank: 'PK', name: 'Huber' }, { rank: 'PK', name: 'Kaiser' }, { rank: 'POM', name: 'Fuchs' },
        { rank: 'POM', name: 'Peters' }, { rank: 'PM', name: 'Lang' }, { rank: 'KA', name: 'Scholz' }
    ]
};

export const StationLogRegister: React.FC = () => {
  // Helper to create an empty schedule
  const createEmptySchedule = () => Array(24).fill('-');

  // Initial State: 30 empty rows
  const [employees, setEmployees] = useState<EmployeeRow[]>(
      Array.from({ length: 30 }, (_, i) => ({
          id: i.toString(),
          rank: '',
          name: '',
          schedule: createEmptySchedule()
      }))
  );

  const [absentees, setAbsentees] = useState<AbsentEmployee[]>([]); 
  const [handovers, setHandovers] = useState<HandoverProtocol[]>([]);
  const [logEvents, setLogEvents] = useState<LogEvent[]>([]);

  // Date Navigation State
  const [viewDate, setViewDate] = useState(new Date().toISOString().split('T')[0]);

  // Tool Selection
  const [selectedTool, setSelectedTool] = useState<ActivityCode>('S');
  
  // Modal State
  const [showAbsentForm, setShowAbsentForm] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [entryType, setEntryType] = useState<'EVENT' | 'HANDOVER'>('EVENT');
  
  // New Absent Form Data
  const [newAbsentName, setNewAbsentName] = useState('');
  const [newAbsentReason, setNewAbsentReason] = useState<'Krank' | 'Urlaub'>('Krank');
  const [newAbsentFrom, setNewAbsentFrom] = useState('');
  const [newAbsentUntil, setNewAbsentUntil] = useState('');

  // New Handover Form Data
  const [handoverForm, setHandoverForm] = useState({
      time: '06:00',
      group: 'Dienstgruppe A',
      leader: ''
  });

  // New Event Form Data
  const [eventForm, setEventForm] = useState({
      time: new Date().toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'}),
      category: 'Besonderes Vorkommnis',
      content: '',
      author: 'PHK Müller' // Mock default
  });

  // Drag State
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({'A': true, 'B': false, 'C': false, 'D': false, 'E': false});

  const toggleGroup = (key: string) => {
      setOpenGroups(prev => ({...prev, [key]: !prev[key]}));
  }

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const currentHour = new Date().getHours();

  // Date Navigation Logic
  const handleDateChange = (offset: number) => {
      const date = new Date(viewDate);
      date.setDate(date.getDate() + offset);
      setViewDate(date.toISOString().split('T')[0]);
  };

  // Helper to determine where to draw the red line
  const isHandoverHour = (h: number) => {
      return handovers.some(entry => {
          const entryHour = parseInt(entry.time.split(':')[0], 10);
          return entryHour === h;
      });
  };

  const handleCellClick = (empId: string, hourIndex: number) => {
      setEmployees(prev => prev.map(emp => {
          if (emp.id === empId) {
              const newSchedule = [...emp.schedule];
              if (newSchedule[hourIndex] === selectedTool) {
                  newSchedule[hourIndex] = '-';
              } else {
                  newSchedule[hourIndex] = selectedTool;
              }
              return { ...emp, schedule: newSchedule };
          }
          return emp;
      }));
  };

  const handleStaffChange = (id: string, field: 'name' | 'rank', value: string) => {
      setEmployees(prev => prev.map(emp => emp.id === id ? { ...emp, [field]: value } : emp));
  };

  const addRow = () => {
      const newId = Date.now().toString();
      setEmployees([...employees, { id: newId, rank: '', name: '', schedule: createEmptySchedule() }]);
  };

  // DRAG AND DROP HANDLERS
  const handleDragStartMember = (e: React.DragEvent, member: StaffMember) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'MEMBER', ...member }));
      e.dataTransfer.effectAllowed = 'copy';
      setIsDraggingGlobal(true);
  };

  const handleDragStartGroup = (e: React.DragEvent, groupKey: string) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'GROUP', groupKey }));
      e.dataTransfer.effectAllowed = 'copy';
      setIsDraggingGlobal(true);
  };

  const handleDragEnd = () => {
      setIsDraggingGlobal(false);
      setDragOverRowId(null);
  };

  const handleDragOverRow = (e: React.DragEvent, rowId: string) => {
      e.preventDefault(); // Necessary to allow dropping
      e.dataTransfer.dropEffect = 'copy';
      if (dragOverRowId !== rowId) {
          setDragOverRowId(rowId);
      }
  };

  const handleDragLeaveRow = (e: React.DragEvent) => {
      e.preventDefault();
  };

  const handleDropOnRow = (e: React.DragEvent, rowId: string, rowIndex: number) => {
      e.preventDefault();
      setIsDraggingGlobal(false);
      setDragOverRowId(null);
      
      try {
          const rawData = e.dataTransfer.getData('text/plain');
          if (!rawData) return;

          const data = JSON.parse(rawData);
          
          if (data.type === 'MEMBER') {
              // Single Member Drop
              setEmployees(prev => prev.map(emp => {
                  if (emp.id === rowId) {
                      return { ...emp, rank: data.rank, name: data.name };
                  }
                  return emp;
              }));
          } else if (data.type === 'GROUP') {
              // Group Drop
              const groupMembers = STAFF_DATABASE[data.groupKey];
              
              // Filter out absentees
              const availableMembers = groupMembers.filter(m => {
                  const memberName = m.name.toLowerCase();
                  return !absentees.some(a => memberName.includes(a.name.toLowerCase()) || a.name.toLowerCase().includes(memberName));
              });

              setEmployees(prev => {
                  const newEmployees = [...prev];
                  // Start filling from the dropped row index
                  availableMembers.forEach((member, i) => {
                      const targetIndex = rowIndex + i;
                      if (targetIndex < newEmployees.length) {
                          newEmployees[targetIndex] = {
                              ...newEmployees[targetIndex],
                              rank: member.rank,
                              name: member.name
                          };
                      }
                  });
                  return newEmployees;
              });
          }
      } catch (err) {
          console.error("Drop failed", err);
      }
  };

  const submitEntry = () => {
      if (entryType === 'HANDOVER') {
          if (!handoverForm.time || !handoverForm.group) return;
          const newEntry: HandoverProtocol = {
              id: Date.now().toString(),
              time: handoverForm.time,
              group: handoverForm.group,
              leader: handoverForm.leader,
              content: '' 
          };
          setHandovers([...handovers, newEntry].sort((a, b) => a.time.localeCompare(b.time)));
          setHandoverForm(prev => ({ ...prev, leader: '', content: '' }));
      } else {
          if (!eventForm.content) return;
          const newEntry: LogEvent = {
              id: Date.now().toString(),
              time: eventForm.time,
              category: eventForm.category,
              content: eventForm.content,
              author: eventForm.author
          };
          setLogEvents([...logEvents, newEntry].sort((a,b) => a.time.localeCompare(b.time)));
          setEventForm(prev => ({ ...prev, content: '' }));
      }
      setShowEntryModal(false);
  };

  const updateHandoverContent = (id: string, text: string) => {
      setHandovers(prev => prev.map(h => h.id === id ? { ...h, content: text } : h));
  };

  const addAbsentee = () => {
      if (!newAbsentName) return;
      const newEntry: AbsentEmployee = {
          id: Date.now().toString(),
          rank: '',
          name: newAbsentName,
          reason: newAbsentReason,
          from: newAbsentFrom || new Date().toLocaleDateString('de-DE'),
          until: newAbsentUntil
      };
      setAbsentees([...absentees, newEntry]);
      setNewAbsentName('');
      setNewAbsentFrom('');
      setNewAbsentUntil('');
      setShowAbsentForm(false);
  };

  const getCellStyle = (code: ActivityCode) => {
      switch (code) {
          case 'S': return 'bg-blue-500 text-white border-blue-600';
          case 'W': return 'bg-slate-500 text-white border-slate-600';
          case 'I': return 'bg-indigo-500 text-white border-indigo-600';
          case 'P': return 'bg-yellow-400 text-yellow-900 border-yellow-500';
          default: return 'bg-white dark:bg-gray-800 text-gray-300 dark:text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700';
      }
  };

  const ToolButton = ({ code, icon, label }: { code: ActivityCode, icon: string, label: string }) => (
      <button
          onClick={() => setSelectedTool(code)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border shadow-sm transition-all ${
              selectedTool === code 
              ? 'ring-2 ring-offset-2 ring-primary border-transparent transform scale-105 bg-gray-50 dark:bg-gray-800' 
              : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 bg-white dark:bg-gray-900'
          }`}
      >
          <div className={`size-5 rounded flex items-center justify-center text-xs font-bold ${getCellStyle(code)}`}>
              {code === '-' ? <span className="material-symbols-outlined text-[10px]">close</span> : code}
          </div>
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{label}</span>
      </button>
  );

  // Combine and Sort Entries for List View
  const combinedLog = [
      ...handovers.map(h => ({ ...h, type: 'HANDOVER' as const, sortTime: h.time })),
      ...logEvents.map(e => ({ ...e, type: 'EVENT' as const, sortTime: e.time }))
  ].sort((a, b) => b.sortTime.localeCompare(a.sortTime)); // Newest first

  return (
    <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
      {/* Header */}
      <div className="px-6 pt-4 pb-4 shrink-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-20">
        <div className="flex items-center justify-between mb-4">
            <div>
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                    <span className="material-symbols-outlined text-slate-600 text-3xl">table_chart</span>
                    Wachbuch
                </h1>
                <p className="text-sm text-gray-500 mt-1 ml-11">Tagesübersicht & Dienstnachweis</p>
            </div>

            <div className="flex gap-4 items-center">
                {/* Subtle Date Picker */}
                <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-lg p-0.5 border border-gray-200 dark:border-gray-700">
                    <button onClick={() => handleDateChange(-1)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white dark:hover:bg-gray-700 rounded-md transition-all">
                        <span className="material-symbols-outlined text-lg">chevron_left</span>
                    </button>
                    <input 
                        type="date" 
                        value={viewDate} 
                        onChange={(e) => setViewDate(e.target.value)}
                        className="bg-transparent border-none text-xs font-bold text-gray-700 dark:text-gray-300 focus:ring-0 px-2 w-24 text-center cursor-pointer"
                    />
                    <button onClick={() => handleDateChange(1)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white dark:hover:bg-gray-700 rounded-md transition-all">
                        <span className="material-symbols-outlined text-lg">chevron_right</span>
                    </button>
                </div>

                {/* Tools / Analysis */}
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-base">print</span>
                        DRUCKEN
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-base">analytics</span>
                        ANALYSE
                    </button>
                </div>
            </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2 py-2">
            <ToolButton code="S" icon="directions_car" label="Streife" />
            <ToolButton code="W" icon="shield" label="Wache" />
            <ToolButton code="I" icon="desk" label="Innendienst" />
            <ToolButton code="P" icon="coffee" label="Pause" />
            <div className="w-px h-8 bg-gray-300 dark:bg-gray-700 mx-2"></div>
            <ToolButton code="-" icon="delete" label="Löschen" />
        </div>
      </div>
      
      {/* Split Layout */}
      <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT SIDEBAR: Available Staff */}
          <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col h-full shrink-0 z-10 shadow-[2px_0_10px_rgba(0,0,0,0.05)]">
              <div className="p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="text-xs font-bold uppercase text-gray-500 tracking-widest flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">groups</span> Verfügbares Personal
                  </h3>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                  {Object.keys(STAFF_DATABASE).map(groupKey => (
                      <div key={groupKey} className="rounded-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
                          {/* Group Header (Draggable) */}
                          <div 
                            className="bg-gray-100 dark:bg-gray-800 px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 select-none"
                            onClick={() => toggleGroup(groupKey)}
                            draggable
                            onDragStart={(e) => handleDragStartGroup(e, groupKey)}
                            onDragEnd={handleDragEnd}
                          >
                              <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-gray-700 dark:text-gray-300">Dienstgruppe {groupKey}</span>
                              </div>
                              <span className={`material-symbols-outlined text-gray-400 text-sm transition-transform ${openGroups[groupKey] ? 'rotate-180' : ''}`}>expand_more</span>
                          </div>
                          
                          {/* Group Members (Draggable) */}
                          {openGroups[groupKey] && (
                              <div className="bg-gray-50 dark:bg-gray-900/50 p-1 space-y-1">
                                  {STAFF_DATABASE[groupKey].map((member, idx) => (
                                      <div 
                                        key={idx}
                                        draggable
                                        onDragStart={(e) => handleDragStartMember(e, member)}
                                        onDragEnd={handleDragEnd}
                                        className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm cursor-grab active:cursor-grabbing group transition-all"
                                      >
                                          <span className="text-[10px] font-bold text-gray-400 w-8">{member.rank}</span>
                                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{member.name}</span>
                                          <span className="material-symbols-outlined text-gray-300 text-sm ml-auto opacity-0 group-hover:opacity-100">drag_indicator</span>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  ))}
              </div>
          </div>

          {/* MIDDLE: Matrix (Scrollable) */}
          <div className="flex-1 overflow-auto custom-scrollbar bg-gray-50/50 dark:bg-gray-900/50 p-4">
              <div className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl shadow-sm inline-block min-w-full pb-2 relative">
                  <table className="border-collapse w-full min-w-[800px]">
                      <thead>
                          <tr>
                              <th className="sticky left-0 z-10 bg-gray-100 dark:bg-gray-800 border-b border-r border-gray-300 dark:border-gray-700 p-2 text-left w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Personal</span>
                              </th>
                              {hours.map(h => {
                                  const isHandover = isHandoverHour(h);
                                  return (
                                    <th key={h} className={`p-1 w-8 text-center border-b border-gray-200 dark:border-gray-700 relative ${
                                        isHandover ? 'border-l-2 border-l-red-500 dark:border-l-red-600' : ''
                                    } ${h === currentHour ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-gray-800'}`}>
                                        {isHandover && (
                                            <div className="absolute -top-1 -left-2 z-20 bg-red-100 dark:bg-red-900 text-red-600 rounded-full w-4 h-4 flex items-center justify-center border border-red-200">
                                                <span className="material-symbols-outlined text-[10px]">swap_horiz</span>
                                            </div>
                                        )}
                                        <span className={`text-[9px] font-bold ${h === currentHour ? 'text-blue-600' : 'text-gray-400'}`}>
                                            {h.toString().padStart(2, '0')}
                                        </span>
                                    </th>
                                  );
                              })}
                          </tr>
                      </thead>
                      <tbody>
                          {employees.map((emp, rowIndex) => (
                              <tr 
                                key={emp.id} 
                                className={`group transition-all ${
                                    dragOverRowId === emp.id 
                                    ? 'bg-blue-50 dark:bg-blue-900/30' // Visual indication of the whole row
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                                }`}
                                onDragOver={(e) => handleDragOverRow(e, emp.id)}
                                onDragLeave={handleDragLeaveRow}
                                onDrop={(e) => handleDropOnRow(e, emp.id, rowIndex)}
                              >
                                  <td className={`sticky left-0 z-10 border-r border-gray-200 dark:border-gray-700 border-b p-1 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] transition-colors relative ${dragOverRowId === emp.id ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800'}`}>
                                      <div className={`flex gap-1 transition-opacity duration-200 ${dragOverRowId === emp.id ? 'opacity-20' : 'opacity-100'}`}>
                                          <input 
                                            type="text" 
                                            placeholder="Dg" 
                                            className={`w-10 text-[10px] font-bold border-none p-1 focus:ring-0 text-right ${
                                                emp.rank 
                                                ? 'text-gray-900 dark:text-white bg-blue-50 dark:bg-blue-900/20 rounded' 
                                                : 'bg-transparent text-gray-500'
                                            }`} 
                                            value={emp.rank}
                                            onChange={(e) => handleStaffChange(emp.id, 'rank', e.target.value)}
                                            style={{ pointerEvents: isDraggingGlobal ? 'none' : 'auto' }}
                                          />
                                          <input 
                                            type="text" 
                                            placeholder="Nachname" 
                                            className={`flex-1 text-[11px] font-medium border-none p-1 focus:ring-0 ${
                                                emp.name 
                                                ? 'text-gray-900 dark:text-white font-bold bg-blue-50 dark:bg-blue-900/20 rounded' 
                                                : 'bg-transparent'
                                            }`}
                                            value={emp.name}
                                            onChange={(e) => handleStaffChange(emp.id, 'name', e.target.value)}
                                            style={{ pointerEvents: isDraggingGlobal ? 'none' : 'auto' }}
                                          />
                                      </div>
                                      
                                      {/* Drop Zone Overlay Badge - Only visible during drag over specific row */}
                                      {dragOverRowId === emp.id && (
                                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                                              <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border border-white dark:border-gray-900 animate-in zoom-in-95 duration-100">
                                                  HIER EINFÜGEN
                                              </span>
                                          </div>
                                      )}
                                  </td>
                                  {emp.schedule.map((code, hIdx) => (
                                      <td 
                                        key={hIdx} 
                                        onClick={() => handleCellClick(emp.id, hIdx)}
                                        className={`border-b border-r border-gray-100 dark:border-gray-800 cursor-pointer text-center p-[1px] transition-colors relative 
                                            ${hIdx === currentHour ? 'bg-blue-50/30' : ''}
                                            ${isHandoverHour(hIdx) ? 'border-l-2 border-l-red-500 dark:border-l-red-600' : ''}
                                        `}
                                      >
                                          <div className={`w-full h-6 flex items-center justify-center rounded-sm text-[9px] font-bold select-none transition-all ${getCellStyle(code)}`}>
                                              {code !== '-' && code}
                                          </div>
                                      </td>
                                  ))}
                              </tr>
                          ))}
                      </tbody>
                  </table>
                  <div className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-2">
                      <button onClick={addRow} className="w-full py-1.5 border border-dashed border-gray-300 dark:border-gray-600 rounded text-gray-500 text-[10px] font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          + ZEILE HINZUFÜGEN
                      </button>
                  </div>
              </div>
          </div>

          {/* RIGHT: Lists (Fixed width) */}
          <div className="w-[320px] border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col h-full shrink-0 shadow-[-2px_0_10px_rgba(0,0,0,0.05)]">
              
              {/* 1. ABWESENHEITEN (Smaller) */}
              <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-800 max-h-[180px] flex flex-col">
                  <div className="px-4 py-2 bg-red-50 dark:bg-red-900/10 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-2 text-red-800 dark:text-red-400">
                          <span className="material-symbols-outlined text-base">person_off</span>
                          <h3 className="text-[10px] font-bold uppercase tracking-wide">Abwesenheiten</h3>
                      </div>
                      <button onClick={() => setShowAbsentForm(!showAbsentForm)} className="text-red-600 hover:bg-red-100 p-1 rounded transition-colors">
                          <span className="material-symbols-outlined text-base">add</span>
                      </button>
                  </div>

                  {showAbsentForm && (
                      <div className="p-3 bg-red-50/50 border-b border-red-100 flex flex-col gap-2 shrink-0 animate-in slide-in-from-top-2">
                          <input 
                            className="text-xs border border-red-200 rounded px-2 py-1.5" 
                            placeholder="Name" 
                            value={newAbsentName} 
                            onChange={e => setNewAbsentName(e.target.value)}
                          />
                          <div className="flex gap-2">
                              <select 
                                className="text-xs border border-red-200 rounded px-2 py-1.5 flex-1"
                                value={newAbsentReason}
                                onChange={e => setNewAbsentReason(e.target.value as any)}
                              >
                                  <option>Krank</option>
                                  <option>Urlaub</option>
                              </select>
                              <button onClick={addAbsentee} className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded">OK</button>
                          </div>
                      </div>
                  )}

                  <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
                      <table className="w-full text-left text-xs">
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                              {absentees.map(a => (
                                  <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                      <td className="px-3 py-1.5 font-bold text-gray-900 dark:text-white">{a.name}</td>
                                      <td className="px-3 py-1.5 text-right">
                                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                              a.reason === 'Krank' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                          }`}>
                                              {a.reason}
                                          </span>
                                      </td>
                                  </tr>
                              ))}
                              {absentees.length === 0 && (
                                  <tr><td colSpan={2} className="px-4 py-4 text-center text-gray-400 italic text-[10px]">Keine Einträge</td></tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>

              {/* 2. UNIFIED TIMELINE */}
              <div className="flex-1 flex flex-col min-h-0 bg-gray-50/30 dark:bg-gray-900/30">
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center shrink-0 bg-white dark:bg-gray-900">
                      <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-500">list_alt</span>
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                              Tagebuch & Übergaben
                          </span>
                      </div>
                      <button 
                          onClick={() => setShowEntryModal(true)}
                          className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold px-2 py-1.5 rounded flex items-center gap-1 transition-colors shadow-sm"
                      >
                          <span className="material-symbols-outlined text-xs">edit</span> VERFASSEN
                      </button>
                  </div>

                  <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
                      {combinedLog.length === 0 ? (
                          <div className="text-center py-10 text-gray-400 italic text-xs">Keine Einträge vorhanden.</div>
                      ) : (
                          combinedLog.map((entry: any) => (
                              <div key={entry.id} className="relative pl-4 group">
                                  {/* Timeline Line */}
                                  <div className="absolute top-0 bottom-[-16px] left-1.5 w-px bg-gray-200 dark:bg-gray-700 group-last:bottom-0"></div>
                                  
                                  {/* Timeline Dot */}
                                  <div className={`absolute top-2 left-0 size-3 rounded-full border-2 border-white dark:border-gray-900 ${entry.type === 'HANDOVER' ? 'bg-slate-400' : 'bg-blue-500'}`}></div>

                                  {entry.type === 'HANDOVER' ? (
                                      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                          <div className="flex justify-between items-start mb-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                                              <div>
                                                  <div className="flex items-center gap-2">
                                                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-wide bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">Übergabe</span>
                                                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{entry.group}</span>
                                                  </div>
                                                  <div className="text-xs font-bold text-gray-900 dark:text-white mt-1">DGL: {entry.leader}</div>
                                              </div>
                                              <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                                                  {entry.time}
                                              </div>
                                          </div>
                                          <textarea 
                                              className="w-full text-xs p-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded resize-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-all min-h-[60px]"
                                              value={entry.content}
                                              onChange={(e) => updateHandoverContent(entry.id, e.target.value)}
                                              placeholder="Besondere Vorkommnisse eingeben..."
                                          />
                                      </div>
                                  ) : (
                                      <div className="bg-white dark:bg-gray-800 border border-blue-100 dark:border-blue-900 p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                          <div className="flex justify-between items-center mb-2">
                                              <div className="flex items-center gap-2">
                                                  <span className="material-symbols-outlined text-blue-500 text-sm">event_note</span>
                                                  <div className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase">{entry.category}</div>
                                              </div>
                                              <div className="text-xs font-mono font-bold text-gray-600 dark:text-gray-400">{entry.time}</div>
                                          </div>
                                          <div className="text-xs text-gray-800 dark:text-gray-200 mb-2 leading-relaxed bg-blue-50/50 dark:bg-blue-900/10 p-2 rounded">
                                              {entry.content}
                                          </div>
                                          <div className="text-[9px] text-gray-400 text-right italic">
                                              Erfasst von: {entry.author}
                                          </div>
                                      </div>
                                  )}
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      </div>

      {/* Unified Entry Modal */}
      {showEntryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-sm border border-gray-200 dark:border-gray-700 p-0 flex flex-col overflow-hidden">
                  
                  {/* Modal Header & Tabs */}
                  <div className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-center p-4 pb-2">
                          <h3 className="text-sm font-bold uppercase text-gray-900 dark:text-white">Neuer Eintrag</h3>
                          <button onClick={() => setShowEntryModal(false)} className="text-gray-400 hover:text-gray-600">
                              <span className="material-symbols-outlined">close</span>
                          </button>
                      </div>
                      <div className="flex px-4 gap-4">
                          <button 
                              onClick={() => setEntryType('EVENT')}
                              className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${entryType === 'EVENT' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                          >
                              Ereignis
                          </button>
                          <button 
                              onClick={() => setEntryType('HANDOVER')}
                              className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${entryType === 'HANDOVER' ? 'border-slate-600 text-slate-900 dark:text-white' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                          >
                              Übergabe
                          </button>
                      </div>
                  </div>
                  
                  {/* Modal Body */}
                  <div className="p-6 flex flex-col gap-4">
                      {entryType === 'EVENT' ? (
                          <>
                              <div className="flex gap-2">
                                  <div className="flex-1">
                                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zeit</label>
                                      <input 
                                          type="time" 
                                          className="w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800"
                                          value={eventForm.time}
                                          onChange={e => setEventForm({...eventForm, time: e.target.value})}
                                      />
                                  </div>
                                  <div className="flex-[2]">
                                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Kategorie</label>
                                      <select 
                                          className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800"
                                          value={eventForm.category}
                                          onChange={e => setEventForm({...eventForm, category: e.target.value})}
                                      >
                                          <option>Besonderes Vorkommnis</option>
                                          <option>Einsatzunterstützung</option>
                                          <option>Systemausfall</option>
                                          <option>Wachbesetzung</option>
                                          <option>Sonstiges</option>
                                      </select>
                                  </div>
                              </div>
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Sachverhalt</label>
                                  <textarea 
                                      rows={4}
                                      className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                      placeholder="Beschreibung des Ereignisses..."
                                      value={eventForm.content}
                                      onChange={e => setEventForm({...eventForm, content: e.target.value})}
                                  />
                                  <p className="text-[9px] text-gray-400 mt-1 italic flex items-center gap-1">
                                      <span className="material-symbols-outlined text-[10px]">lock</span>
                                      Nicht mehr editierbar nach Speicherung.
                                  </p>
                              </div>
                              <button 
                                  onClick={submitEntry}
                                  className="mt-2 w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md transition-all flex justify-center items-center gap-2"
                              >
                                  <span className="material-symbols-outlined text-sm">check_circle</span> EREIGNIS FESTSCHREIBEN
                              </button>
                          </>
                      ) : (
                          <>
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zeitpunkt</label>
                                  <input 
                                      type="time" 
                                      className="w-full text-sm font-bold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800"
                                      value={handoverForm.time}
                                      onChange={e => setHandoverForm({...handoverForm, time: e.target.value})}
                                  />
                              </div>
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Übernehmende Dienstgruppe</label>
                                  <select 
                                      className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800"
                                      value={handoverForm.group}
                                      onChange={e => setHandoverForm({...handoverForm, group: e.target.value})}
                                  >
                                      <option>Dienstgruppe A</option>
                                      <option>Dienstgruppe B</option>
                                      <option>Dienstgruppe C</option>
                                      <option>Dienstgruppe D</option>
                                      <option>Sonderdienst</option>
                                  </select>
                              </div>
                              <div>
                                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Dienstgruppenleiter (DGL)</label>
                                  <input 
                                      type="text" 
                                      placeholder="Name / Dienstgrad"
                                      className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-gray-50 dark:bg-gray-800"
                                      value={handoverForm.leader}
                                      onChange={e => setHandoverForm({...handoverForm, leader: e.target.value})}
                                  />
                              </div>
                              <button 
                                  onClick={submitEntry}
                                  className="mt-2 w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold shadow-md transition-all flex justify-center items-center gap-2"
                              >
                                  <span className="material-symbols-outlined text-sm">save</span> ÜBERGABE SPEICHERN
                              </button>
                          </>
                      )}
                  </div>
              </div>
          </div>
      )}

    </section>
  );
};