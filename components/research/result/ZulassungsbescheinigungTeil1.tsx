
import React from 'react';

// Interface für die Datenstruktur
export interface CarData {
    amtlichesKennzeichen: string;
    nachname: string;
    vorname: string;
    adresse: string;
    plzOrt: string;
    erstzulassung: string;
    hsn: string;
    tsn: string;
    klasse: string;
    aufbau: string;
    fin: string;
    checkDigit: string;
    marke: string;
    typ: string;
    variante: string;
    herstellerKurz: string;
    bezeichnungKlasse: string;
    bezeichnungAufbau?: string;
    emissionEg: string;
    emissionKlasse: string;
    kraftstoff: string;
    kraftstoffCode: string;
    emissionCode: string;
    hubraum: string;
    achsen: string;
    antriebsachsen: string;
    leistung: string;
    drehzahl: string;
    speed: string;
    laenge: string;
    breite: string;
    hoehe: string;
    masseLeer: string;
    tank: string;
    stuetzlast: string;
    leistGewicht: string;
    masseGesamt: string;
    masseGesamtNat: string;
    geraeuschStand: string;
    geraeuschDrehzahl: string;
    geraeuschFahr: string;
    anhLastGeb: string;
    anhLastUngeb: string;
    sitze: string;
    stehplaetze: string;
    reifen1: string;
    reifen2: string;
    reifen3: string;
    farbe: string;
    farbeCode: string;
    egTyp: string;
    datumK: string;
    merkmal: string;
    nrBrief: string;
    bemerkungen: string;
    hu: string;
    datumAusstellung: string;
}

interface Props {
    data: CarData;
    className?: string;
}

// Styles constants
const BORDER_COLOR = 'border-[#006f58]';
const TEXT_GREEN = 'text-[#006f58]';
const BG_HIGHLIGHT = 'bg-[#e2f0d9]';

const ZField = ({ 
    code, 
    val, 
    label, 
    className = "", 
    noBorderR = false,
    noBorderB = false,
    width = "",
    bg = ""
}: { 
    code?: string, 
    val?: string, 
    label?: string, 
    className?: string, 
    noBorderR?: boolean, 
    noBorderB?: boolean,
    width?: string,
    bg?: string
}) => (
    <div className={`relative flex flex-col justify-end px-1 py-0.5 ${!noBorderR ? 'border-r' : ''} ${!noBorderB ? 'border-b' : ''} ${BORDER_COLOR} ${width} ${bg} ${className} min-h-[28px]`}>
        {code && <span className={`absolute top-[1px] left-[2px] text-[7px] font-bold ${TEXT_GREEN} leading-none`}>{code}</span>}
        {label && <span className={`absolute top-[1px] right-[2px] text-[6px] ${TEXT_GREEN} uppercase leading-none hidden sm:block`}>{label}</span>}
        <span className="font-mono text-[11px] font-bold text-gray-900 leading-tight truncate mt-2 pl-1">{val}</span>
    </div>
);

export const ZulassungsbescheinigungTeil1: React.FC<Props> = ({ data, className = '' }) => {
    return (
        <div className={`flex justify-center w-full overflow-x-auto py-4 ${className}`}>
            <div 
                className={`w-[210mm] h-[105mm] shadow-xl relative text-black overflow-hidden font-arial select-none shrink-0 print:shadow-none print:m-0`}
                style={{
                    backgroundColor: '#fcfde5',
                    backgroundImage: 'repeating-linear-gradient(45deg, #eef7e6 25%, transparent 25%, transparent 75%, #eef7e6 75%, #eef7e6), repeating-linear-gradient(45deg, #eef7e6 25%, #fcfde5 25%, #fcfde5 75%, #eef7e6 75%, #eef7e6)',
                    backgroundPosition: '0 0, 10px 10px',
                    backgroundSize: '20px 20px'
                }}
            >
                {/* GLOBAL BORDER CONTAINER */}
                <div className={`absolute inset-0 m-2 border-2 ${BORDER_COLOR} flex`}>
                    
                    {/* --- LEFT PANEL (Owner & Header) --- */}
                    <div className={`w-[34%] h-full flex flex-col border-r-2 ${BORDER_COLOR}`}>
                        
                        {/* Header Area */}
                        <div className={`h-[45px] p-2 border-b ${BORDER_COLOR} relative`}>
                            <h2 className={`text-[13px] font-bold ${TEXT_GREEN} leading-none`}>Zulassungsbescheinigung Teil I</h2>
                            <p className={`text-[8px] ${TEXT_GREEN} mt-0.5`}>(Fahrzeugschein)</p>
                            <div className="absolute top-2 right-2 text-right">
                                <p className={`text-[6px] ${TEXT_GREEN}`}>Bundesrepublik</p>
                                <p className={`text-[6px] ${TEXT_GREEN} font-bold`}>Deutschland</p>
                                <div className="mt-1 flex justify-end">
                                    <div className="border border-black w-5 h-3 flex items-center justify-center font-bold text-[8px] rounded-[1px]">D</div>
                                </div>
                            </div>
                        </div>

                        {/* License Plate (A) */}
                        <div className={`h-[40px] px-2 py-1 border-b ${BORDER_COLOR} flex flex-col justify-center bg-white/40`}>
                            <span className={`text-[7px] font-bold ${TEXT_GREEN}`}>A Amtliches Kennzeichen</span>
                            <div className="text-center font-mono text-xl font-bold tracking-widest">{data.amtlichesKennzeichen}</div>
                        </div>

                        {/* Owner Data (C) */}
                        <div className="flex-1 p-1 flex flex-col gap-0.5 relative">
                            <ZField code="C.1.1" val={data.nachname} label="Name/Firma" className="bg-transparent" noBorderB noBorderR />
                            <ZField code="C.1.2" val={data.vorname} label="Vorname" className="bg-transparent" noBorderB noBorderR />
                            <ZField code="C.1.3" val={data.adresse} label="Anschrift" className="bg-transparent" noBorderB noBorderR />
                            <div className="pl-4 font-mono text-[11px] font-bold truncate">{data.plzOrt}</div>
                            
                            {/* HU Badge & Date at bottom left */}
                            <div className="absolute bottom-1 left-1 right-1 flex justify-between items-end border-t border-[#006f58]/30 pt-1">
                                <div className="flex flex-col">
                                    <span className={`text-[7px] ${TEXT_GREEN}`}>X Nächste HU</span>
                                    <div className="flex items-center gap-1">
                                        <div className="size-6 rounded-full bg-orange-300 border border-white shadow-sm flex items-center justify-center text-[7px] font-bold rotate-12">{data.hu}</div>
                                        <span className="font-mono text-xs font-bold">{data.hu}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className={`text-[7px] ${TEXT_GREEN} block`}>I Datum</span>
                                    <span className="font-mono text-xs font-bold">{data.datumAusstellung}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- RIGHT PANEL (Technical Grid) --- */}
                    <div className="flex-1 flex flex-col">
                        
                        {/* Top Row: B, 2.1, 2.2, J, 4 ... */}
                        <div className={`flex border-b ${BORDER_COLOR} h-[32px]`}>
                            <ZField width="w-[18%]" code="B" val={data.erstzulassung} bg={BG_HIGHLIGHT} />
                            <ZField width="w-[12%]" code="2.1" val={data.hsn} />
                            <ZField width="w-[20%]" code="2.2" val={data.tsn} />
                            
                            <div className="flex-1 flex">
                                <div className={`w-[20%] flex flex-col border-r ${BORDER_COLOR}`}>
                                    <ZField code="J" val={data.klasse} className="h-1/2" />
                                    <ZField code="4" val={data.aufbau} className="h-1/2" noBorderB />
                                </div>
                                <div className="flex-1 flex flex-col">
                                    <div className="flex h-1/2">
                                        <ZField width="w-full" code="E" val={data.fin} noBorderB />
                                        <div className={`w-[20px] border-l ${BORDER_COLOR} flex items-center justify-center text-[9px]`}>{data.checkDigit}</div>
                                    </div>
                                    <div className="h-1/2 bg-gray-100/20"></div> 
                                </div>
                            </div>
                        </div>

                        {/* Split into Two Main Tech Columns */}
                        <div className="flex-1 flex">
                            
                            {/* --- TECH LEFT SUB-COLUMN --- */}
                            <div className={`w-[52%] border-r-2 ${BORDER_COLOR} flex flex-col`}>
                                <ZField code="D.1" val={data.marke} />
                                <ZField code="D.2" val={data.variante} />
                                <ZField code="D.3" val={data.typ} />
                                <ZField code="2" val={data.herstellerKurz} />
                                <ZField code="5" val={data.bezeichnungKlasse} className="text-[9px]" />
                                <ZField code="V.9" val={data.emissionEg} />
                                <ZField code="14" val={data.emissionKlasse} className="text-[9px]" />
                                <div className="flex">
                                    <ZField width="w-[35%]" code="P.3" val={data.kraftstoff} />
                                    <ZField width="w-[15%]" code="10" val={data.kraftstoffCode} />
                                    <ZField width="w-[25%]" code="14.1" val={data.emissionCode} />
                                    <ZField width="w-[25%]" code="P.1" val={data.hubraum} noBorderR />
                                </div>
                                <div className="flex-1 p-1 relative">
                                    <span className={`absolute top-0.5 left-1 text-[7px] font-bold ${TEXT_GREEN}`}>22</span>
                                    <p className="font-mono text-[9px] leading-tight mt-3 uppercase">{data.bemerkungen}</p>
                                </div>
                            </div>

                            {/* --- TECH RIGHT SUB-COLUMN --- */}
                            <div className="flex-1 flex flex-col">
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[12%]" code="L" val={data.achsen} />
                                    <ZField width="w-[12%]" code="9" val={data.antriebsachsen} />
                                    <ZField width="w-[50%]" code="P.2/P.4" val={`${data.leistung} / ${data.drehzahl}`} />
                                    <ZField width="w-[26%]" code="T" val={data.speed} noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[25%]" code="18" val={data.laenge} />
                                    <ZField width="w-[25%]" code="19" val={data.breite} />
                                    <ZField width="w-[25%]" code="20" val={data.hoehe} />
                                    <ZField width="w-[25%]" code="G" val={data.masseLeer} noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[25%]" code="12" val={data.tank} />
                                    <ZField width="w-[25%]" code="13" val={data.stuetzlast} />
                                    <ZField width="w-[25%]" code="Q" val={data.leistGewicht} />
                                    <ZField width="w-[25%]" code="V.7" val="-" noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[50%]" code="F.1" val={data.masseGesamt} />
                                    <ZField width="w-[50%]" code="F.2" val={data.masseGesamtNat} noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[33%]" code="7.1" val="01050" />
                                    <ZField width="w-[33%]" code="7.2" val="00980" />
                                    <ZField width="w-[34%]" code="7.3" val="-" noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[33%]" code="8.1" val="01050" />
                                    <ZField width="w-[33%]" code="8.2" val="00980" />
                                    <ZField width="w-[34%]" code="8.3" val="-" noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[33%]" code="U.1" val={data.geraeuschStand} />
                                    <ZField width="w-[33%]" code="U.2" val={data.geraeuschDrehzahl} />
                                    <ZField width="w-[34%]" code="U.3" val={data.geraeuschFahr} noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[50%]" code="O.1" val={data.anhLastGeb} />
                                    <ZField width="w-[50%]" code="O.2" val={data.anhLastUngeb} noBorderR />
                                </div>
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[33%]" code="S.1" val={data.sitze} />
                                    <ZField width="w-[67%]" code="S.2" val={data.stehplaetze} noBorderR />
                                </div>
                                <ZField code="15.1" val={data.reifen1} />
                                <ZField code="15.2" val={data.reifen2} />
                                <ZField code="15.3" val={data.reifen3} className="min-h-[20px]" />
                                
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[70%]" code="R" val={data.farbe} />
                                    <ZField width="w-[30%]" code="11" val={data.farbeCode} noBorderR />
                                </div>
                                <ZField code="K" val={data.egTyp} className="text-[10px]" />
                                <div className={`flex border-b ${BORDER_COLOR}`}>
                                    <ZField width="w-[50%]" code="6" val={data.datumK} />
                                    <ZField width="w-[15%]" code="17" val={data.merkmal} />
                                    <ZField width="w-[35%]" code="16" val={data.nrBrief} noBorderR />
                                </div>
                                <div className="flex-1 border-t border-transparent bg-[#f4f9e9] relative"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
