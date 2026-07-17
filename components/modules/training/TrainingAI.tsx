
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";

interface TrainingAIProps {
    onClose: () => void;
}

interface Message {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    timestamp: string;
}

const SUGGESTIONS = [
    "Wie lege ich einen neuen Vorgang an?",
    "Was bedeutet der Status 'Teilverdeckt'?",
    "Wie verknüpfe ich eine Person mit einem Fahrzeug?",
    "Erkläre mir das PIAV-Modul."
];

export const TrainingAI: React.FC<TrainingAIProps> = ({ onClose }) => {
    const [messages, setMessages] = useState<Message[]>([
        { 
            id: 'init', 
            sender: 'ai', 
            text: 'Hallo! Ich bin Ihr persönlicher Trainings-Assistent für AEGIS. Stellen Sie mir Fragen zur Bedienung oder zu polizeilichen Prozessen im System.', 
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatSessionRef = useRef<Chat | null>(null);

    // Initialize Gemini Chat Session
    useEffect(() => {
        try {
            if (process.env.API_KEY) {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                chatSessionRef.current = ai.chats.create({
                    model: 'gemini-3-flash-preview',
                    config: {
                        systemInstruction: `Du bist ein spezialisierter KI-Trainings-Assistent für die Polizei-Software 'AEGIS' in NRW.
                        
                        OBERSTE PRIORITÄT: Fasse dich extrem kurz und knapp.
                        1. Antworte in maximal 2-3 Sätzen.
                        2. Komm sofort auf den Punkt.
                        3. Vermeide lange Einleitungen wie "Gerne erkläre ich Ihnen...".
                        4. Sei professionell und sachlich.

                        Deine Themen:
                        - Bedienkonzepte (Vorgangsanlage, Datenerfassung, Recherche).
                        - Polizeiliche Fachbegriffe.
                        
                        Wichtige Konzepte in AEGIS:
                        - 'Vorgang': Die digitale Akte.
                        - 'Personen & Objekte': Werden als Entitäten angelegt und über 'Beziehungen' verknüpft.
                        - 'PIAV': Polizeilicher Informations- und Analyseverbund.`,
                    }
                });
            } else {
                console.warn("API Key not found. AI features will maintain simulation mode fallback.");
            }
        } catch (error) {
            console.error("Failed to initialize AI:", error);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (text: string) => {
        if (!text.trim()) return;

        const newUserMsg: Message = {
            id: Date.now().toString(),
            sender: 'user',
            text: text,
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        };

        setMessages(prev => [...prev, newUserMsg]);
        setInputText('');
        setIsTyping(true);

        try {
            let responseText = "";

            if (chatSessionRef.current) {
                // Real AI Request
                const result = await chatSessionRef.current.sendMessage({ message: text });
                responseText = result.text || "Ich konnte darauf keine Antwort generieren.";
            } else {
                // Fallback Simulation (if no API key provided in env)
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                if (text.toLowerCase().includes("vorgang")) {
                    responseText = "Klicken Sie auf 'Neuer Vorgang' in der Sidebar. Wählen Sie danach das Hauptdelikt aus.";
                } else if (text.toLowerCase().includes("verknüpf")) {
                    responseText = "Nutzen Sie Drag & Drop aus der Seitenleiste oder den Button 'Neue Verknüpfung' in der Detailansicht.";
                } else if (text.toLowerCase().includes("piav")) {
                    responseText = "PIAV dient dem überregionalen Datenaustausch. Sie finden es als Tab innerhalb der Vorgangsakte.";
                } else {
                    responseText = "Im Offline-Modus kann ich nur Standardfragen beantworten. Bitte API-Key prüfen.";
                }
            }

            const newAiMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: responseText,
                timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            };
            setMessages(prev => [...prev, newAiMsg]);

        } catch (error) {
            console.error("AI Error:", error);
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: "Fehler bei der Verbindung zum Trainingsserver.",
                timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend(inputText);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 w-full max-w-4xl h-[80vh] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 p-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                            <span className="material-symbols-outlined text-xl">auto_awesome</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-gray-900 dark:text-white leading-none">AEGIS Trainings-KI</h2>
                            <p className="text-xs text-gray-500 mt-1">
                                {chatSessionRef.current ? 'Verbunden mit Gemini Flash' : 'Simulationsmodus (Demo)'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-gray-50/50 dark:bg-black/20 space-y-6">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`size-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'ai' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                                <span className="material-symbols-outlined text-sm">{msg.sender === 'ai' ? 'smart_toy' : 'person'}</span>
                            </div>
                            <div className={`max-w-[80%] space-y-1 ${msg.sender === 'user' ? 'items-end flex flex-col' : ''}`}>
                                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                                    msg.sender === 'user' 
                                    ? 'bg-gray-900 text-white rounded-tr-none' 
                                    : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-tl-none'
                                }`}>
                                    {msg.text}
                                </div>
                                <span className="text-[10px] text-gray-400 px-1">{msg.timestamp}</span>
                            </div>
                        </div>
                    ))}
                    
                    {isTyping && (
                        <div className="flex gap-4">
                             <div className="size-8 rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-sm">smart_toy</span>
                            </div>
                            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                                <span className="size-2 bg-gray-400 rounded-full animate-bounce"></span>
                                <span className="size-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="size-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Suggestions */}
                {messages.length < 3 && (
                    <div className="px-6 py-2 bg-white dark:bg-gray-900 flex gap-2 overflow-x-auto custom-scrollbar shrink-0">
                        {SUGGESTIONS.map((s, i) => (
                            <button 
                                key={i} 
                                onClick={() => handleSend(s)}
                                className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 rounded-full text-xs font-bold whitespace-nowrap hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 shrink-0">
                    <div className="relative">
                        <input 
                            type="text" 
                            className="w-full pl-4 pr-12 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                            placeholder="Stellen Sie eine Frage..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />
                        <button 
                            onClick={() => handleSend(inputText)}
                            disabled={!inputText.trim() || isTyping}
                            className="absolute right-2 top-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:bg-gray-300 transition-colors"
                        >
                            <span className="material-symbols-outlined text-lg">send</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
