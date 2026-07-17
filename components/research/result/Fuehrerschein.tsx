
import React from 'react';

export interface LicenseClass {
    category: string;
    dateIssue?: string;
    dateExpiry?: string;
    restrictions?: string; // z.B. 01.06, 95
}

export interface LicenseData {
    // Front
    lastName: string;
    firstName: string;
    dob: string;
    pob: string;
    dateIssue: string;
    dateExpiry: string;
    authority: string;
    licenseNumber: string;
    image: string; // URL
    signature: string; // Text rep
    
    // Back (Classes)
    classes: LicenseClass[];
    
    // Meta
    serialNumber: string;
}

interface Props {
    data: LicenseData;
}

// Fix: Made children optional to resolve Property 'children' is missing error
const CardBackground = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
    <div 
        className={`w-[85.6mm] h-[53.98mm] rounded-xl relative overflow-hidden shadow-lg border border-gray-300 select-none shrink-0 ${className}`}
        style={{
            backgroundImage: 'linear-gradient(135deg, #fcebeb 0%, #fff7e6 50%, #e6f7f2 100%)',
        }}
    >
        {/* Guilloche Pattern Simulation */}
        <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, #d97706 2px, #d97706 3px)',
            backgroundSize: '20px 20px'
        }}></div>
        {children}
    </div>
);

const Label = ({ num, text, className = "" }: { num: string, text?: string, className?: string }) => (
    <div className={`text-[6px] text-gray-500 font-bold flex gap-0.5 items-baseline ${className}`}>
        <span className="text-blue-700">{num}.</span>
        {text && <span>{text}</span>}
    </div>
);

const Value = ({ val, className = "" }: { val: string, className?: string }) => (
    <div className={`text-[10px] font-bold text-gray-900 leading-tight font-sans ${className}`}>{val}</div>
);

export const Fuehrerschein: React.FC<Props> = ({ data }) => {
    
    // Helper to find class data
    const getClass = (cat: string) => data.classes.find(c => c.category === cat);

    const renderClassRow = (cat: string, icon?: string) => {
        const c = getClass(cat);
        return (
            <div className="flex border-b border-gray-400/30 h-[14px] items-center text-[7px] font-bold">
                <div className="w-[15%] border-r border-gray-400/30 pl-1">{cat}</div>
                <div className="w-[15%] border-r border-gray-400/30 flex justify-center">
                    {/* Placeholder for Vehicle Icon */}
                    {icon && <span className="material-symbols-outlined text-[8px] opacity-50">{icon}</span>}
                </div>
                <div className="w-[23%] border-r border-gray-400/30 pl-1">{c?.dateIssue || ''}</div>
                <div className="w-[23%] border-r border-gray-400/30 pl-1">{c?.dateExpiry || ''}</div>
                <div className="w-[24%] pl-1">{c?.restrictions || ''}</div>
            </div>
        );
    };

    return (
        <div className="flex flex-col xl:flex-row gap-8 items-center justify-center p-4">
            
            {/* --- VORDERSEITE --- */}
            <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Vorderseite</span>
                <CardBackground>
                    <div className="p-3 h-full flex flex-col relative z-10">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-1">
                            <div className="flex gap-2">
                                <div className="bg-blue-800 text-white w-8 h-5 rounded flex items-center justify-center text-[8px] font-bold relative overflow-hidden">
                                    <span className="z-10">D</span>
                                    <div className="absolute inset-0 flex flex-wrap content-center justify-center opacity-30 gap-0.5">
                                        {[...Array(12)].map((_,i) => <div key={i} className="size-0.5 bg-yellow-400 rounded-full"></div>)}
                                    </div>
                                </div>
                                <span className="text-[9px] font-bold text-blue-900 uppercase">Führerschein Bundesrepublik Deutschland</span>
                            </div>
                        </div>

                        <div className="flex gap-3 h-full">
                            {/* Left Column: Photo */}
                            <div className="w-[28mm] flex flex-col justify-end">
                                <img src={data.image} alt="Passbild" className="w-full h-[35mm] object-cover rounded grayscale contrast-125 border border-gray-300" />
                            </div>

                            {/* Right Column: Data */}
                            <div className="flex-1 flex flex-col gap-0.5 relative">
                                <div>
                                    <Label num="1." text="Name" />
                                    <Value val={data.lastName} />
                                </div>
                                <div>
                                    <Label num="2." text="Vorname" />
                                    <Value val={data.firstName} />
                                </div>
                                <div>
                                    <Label num="3." text="Geburtsdatum und -ort" />
                                    <Value val={`${data.dob} ${data.pob}`} />
                                </div>
                                
                                <div className="flex gap-4">
                                    <div>
                                        <Label num="4a." text="Ausstellungsdatum" />
                                        <Value val={data.dateIssue} />
                                    </div>
                                    <div>
                                        <Label num="4c." text="Behörde" />
                                        <Value val={data.authority} />
                                    </div>
                                </div>
                                
                                <div>
                                    <Label num="4b." text="Ablaufdatum" />
                                    <Value val={data.dateExpiry} />
                                </div>

                                <div>
                                    <Label num="5." text="Führerscheinnummer" />
                                    <Value val={data.licenseNumber} className="font-mono tracking-wide" />
                                </div>

                                {/* Signature Overlay */}
                                <div className="absolute bottom-6 right-0 w-32 h-8 flex items-end justify-end opacity-70">
                                    <span className="font-script text-xl transform -rotate-2">{data.signature}</span>
                                    <Label num="7." className="absolute bottom-0 right-full mr-1" />
                                </div>
                            </div>
                        </div>
                    </div>
                </CardBackground>
            </div>

            {/* --- RÜCKSEITE --- */}
            <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Rückseite</span>
                <CardBackground>
                    <div className="flex h-full">
                        {/* Left Strip */}
                        <div className="w-[5mm] border-r border-gray-400/20 h-full flex flex-col justify-end pb-2 items-center">
                            <div className="vertical-text text-[6px] font-bold text-gray-400 rotate-180 writing-mode-vertical" style={{ writingMode: 'vertical-rl' }}>
                                {data.serialNumber}
                            </div>
                        </div>

                        {/* Main Table */}
                        <div className="flex-1 p-2 pt-3">
                            {/* Table Header */}
                            <div className="flex border-b border-gray-500 h-[10px] items-end text-[6px] font-bold text-gray-600">
                                <div className="w-[15%] pl-1">9.</div>
                                <div className="w-[15%] text-center">10.</div>
                                <div className="w-[23%] pl-1">11.</div>
                                <div className="w-[23%] pl-1">12.</div>
                                <div className="w-[24%] pl-1">10.</div>
                            </div>

                            {/* Rows - Compressed to fit */}
                            <div className="flex flex-col">
                                {renderClassRow('AM', 'moped')}
                                {renderClassRow('A1', 'two_wheeler')}
                                {renderClassRow('A2', 'sports_motorsports')}
                                {renderClassRow('A', 'motorcycle')}
                                {renderClassRow('B1', 'directions_car')}
                                {renderClassRow('B', 'directions_car')}
                                {renderClassRow('C1', 'local_shipping')}
                                {renderClassRow('C', 'local_shipping')}
                                {renderClassRow('D1', 'directions_bus')}
                                {renderClassRow('D', 'directions_bus')}
                                {renderClassRow('BE', 'rv_hookup')}
                                {renderClassRow('C1E', 'local_shipping')}
                                {renderClassRow('CE', 'local_shipping')}
                                {renderClassRow('D1E', 'directions_bus')}
                                {renderClassRow('DE', 'directions_bus')}
                                {renderClassRow('L', 'agriculture')}
                                {renderClassRow('T', 'agriculture')}
                            </div>
                        </div>
                    </div>
                </CardBackground>
            </div>

        </div>
    );
};
