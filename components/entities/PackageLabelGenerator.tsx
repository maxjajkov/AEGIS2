
import React from 'react';
import { Case, Dispatch } from '../../types';

interface PackageLabelGeneratorProps {
    dispatch: Dispatch;
    caseData: Case;
}

export const PackageLabelGenerator: React.FC<PackageLabelGeneratorProps> = ({ dispatch, caseData }) => {
    // Hilfsfunktion für Barcode-Simulation
    const Barcode = ({ value }: { value: string }) => (
        <div className="flex flex-col items-center w-full">
            <div className="h-12 flex items-stretch gap-[1px] bg-white w-full border-x border-black overflow-hidden">
                {value.split('').map((char, i) => (
                    <div key={i} style={{ width: (char.charCodeAt(0) % 3 + 1) + 'px', backgroundColor: i % 2 === 0 ? 'black' : 'white' }} />
                ))}
                {[...Array(80)].map((_, i) => (
                    <div key={`fill-${i}`} style={{ width: (Math.random() * 2 + 1) + 'px', backgroundColor: Math.random() > 0.5 ? 'black' : 'white' }} />
                ))}
            </div>
            <div className="font-mono text-[9px] font-bold mt-1 tracking-[0.3em] uppercase">{value}</div>
        </div>
    );

    const physicalItems = [
        ...(caseData.items || []).filter(i => dispatch.physicalItemIds?.includes(i.id)),
        ...(caseData.evidence || []).filter(e => dispatch.physicalItemIds?.includes(e.id))
    ];

    return (
        <div className="w-[105mm] h-[148mm] bg-white text-black p-6 border-2 border-black flex flex-col font-sans select-none shadow-sm print:shadow-none print:m-0">
            {/* Top Logo & Type */}
            <div className="flex justify-between items-start mb-6 border-b-2 border-black pb-4">
                <div>
                    <h1 className="text-sm font-black uppercase leading-none">Polizei Nordrhein-Westfalen</h1>
                    <p className="text-[10px] font-bold mt-1 uppercase tracking-wider">Asservaten- & Beweismittelversand</p>
                </div>
                <div className="size-14 border-4 border-black rounded-lg flex items-center justify-center font-black text-2xl">
                    {dispatch.type.charAt(0).toUpperCase()}
                </div>
            </div>

            <div className="flex-1 space-y-8">
                {/* Sender */}
                <div className="text-[10px]">
                    <span className="font-bold border-b border-black uppercase text-[8px]">Absender:</span>
                    <p className="mt-1.5 font-black uppercase">{caseData.station || 'KPB Musterstadt - DSt 12'}</p>
                    <p>Vorgangsverwaltung AEGIS</p>
                    <p>Musterstraße 1, 12345 Musterstadt</p>
                </div>

                {/* Recipient - Large & Clear */}
                <div className="pl-6 border-l-8 border-black py-2 bg-gray-50 pr-4">
                    <span className="text-[10px] font-bold uppercase block mb-1.5 opacity-60">Empfänger:</span>
                    <p className="text-xl font-black leading-tight uppercase">{dispatch.recipient || 'KEIN EMPFÄNGER GEWÄHLT'}</p>
                    <p className="text-sm font-bold mt-1">{dispatch.recipientDetails}</p>
                </div>

                {/* Content Table */}
                <div className="border border-black rounded-md overflow-hidden bg-white">
                    <div className="bg-black text-white px-2 py-1 text-[9px] font-black uppercase">Enthaltene Asservate / Objekte</div>
                    <div className="max-h-[180px] overflow-hidden">
                        <table className="w-full text-left text-[10px]">
                            <tbody className="divide-y divide-black/10">
                                {physicalItems.map((item: any, idx) => (
                                    <tr key={idx}>
                                        <td className="px-2 py-1.5 font-black border-r border-black/10 w-8">{idx + 1}</td>
                                        <td className="px-2 py-1.5">
                                            <span className="font-bold">{item.name || item.number}</span>
                                            <span className="block text-[8px] opacity-60 font-mono">ID: {item.id.slice(-8).toUpperCase()}</span>
                                        </td>
                                    </tr>
                                ))}
                                {physicalItems.length === 0 && (
                                    <tr>
                                        <td colSpan={2} className="px-2 py-4 text-center italic opacity-40">Keine physischen Objekte verzeichnet</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Bottom Meta & Security */}
            <div className="mt-auto pt-6 border-t-2 border-black space-y-5">
                <div className="flex justify-between items-end">
                    <div className="text-[10px]">
                        <p className="font-bold uppercase text-[8px]">Vorgangs-ID:</p>
                        <p className="font-mono font-bold text-sm">{caseData.number}</p>
                    </div>
                    <div className="text-[10px] text-right">
                        <p className="font-bold uppercase text-[8px]">Versand-ID:</p>
                        <p className="font-mono">{dispatch.id.toUpperCase()}</p>
                    </div>
                </div>
                
                <Barcode value={dispatch.hash || `DSP-${dispatch.id}`} />
                
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tighter pt-2 border-t border-black/10">
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">verified_user</span> AEGIS SECURE</span>
                    <span className="bg-black text-white px-2 py-0.5 rounded">NICHT ÖFFNEN - BEWEISMITTEL</span>
                </div>
            </div>
        </div>
    );
};
