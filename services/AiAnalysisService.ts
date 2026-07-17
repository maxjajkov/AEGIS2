
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisIssue } from "../types";

export class AiAnalysisService {
  private ai: GoogleGenAI;
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.API_KEY;
    if (this.apiKey) {
      this.ai = new GoogleGenAI({ apiKey: this.apiKey });
    }
  }

  /**
   * Führt eine Rechtschreib- und Grammatikprüfung durch.
   */
  async checkSpelling(data: any): Promise<AnalysisIssue[]> {
    if (!this.apiKey) {
      return this.mockSpellCheck(data);
    }

    try {
      // Prompt construction: Filter relevant string fields to save tokens and focus model
      const textFields = this.extractStringFields(data);
      if (Object.keys(textFields).length === 0) return [];

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Du bist ein Assistent für die Polizei NRW. Überprüfe die folgenden Texte auf Rechtschreib- und Grammatikfehler.
        Berücksichtige den behördlichen Schreibstil (sachlich, objektiv).
        Ignoriere Eigennamen, wenn sie plausibel erscheinen.
        
        Daten: ${JSON.stringify(textFields)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING, description: "Name des fehlerhaften Feldes" },
                message: { type: Type.STRING, description: "Beschreibung des Fehlers" },
                suggestion: { type: Type.STRING, description: "Korrigierter Textvorschlag" },
                severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] }
              },
              required: ["field", "message", "severity"]
            }
          }
        }
      });

      const rawIssues = JSON.parse(response.text || "[]");
      
      // Map to app types and add IDs
      return rawIssues.map((issue: any, index: number) => ({
        id: `spell-${Date.now()}-${index}`,
        type: 'SPELLING',
        field: issue.field,
        message: issue.message,
        suggestion: issue.suggestion,
        severity: issue.severity
      }));

    } catch (error) {
      console.error("AI Spellcheck failed:", error);
      return this.mockSpellCheck(data);
    }
  }

  /**
   * Führt eine logische Plausibilitätsprüfung durch.
   */
  async checkPlausibility(data: any, contextType: string): Promise<AnalysisIssue[]> {
    if (!this.apiKey) {
      return this.mockPlausibilityCheck(data);
    }

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Du bist ein erfahrener Polizeibeamter in NRW. Prüfe den folgenden Datensatz (Typ: ${contextType}) auf logische Fehler, Unstimmigkeiten oder fehlende Pflichtangaben für eine strafprozessuale Erfassung.
        
        Regeln:
        - Beschuldigte benötigen eine ladungsfähige Anschrift.
        - Geburtsdaten dürfen nicht in der Zukunft liegen.
        - Sachbeschreibungen müssen detailliert sein (mehr als 1 Wort).
        - Kennzeichen müssen das Format 'XX-XX 0000' haben.
        
        Daten: ${JSON.stringify(data)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING },
                message: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
                suggestion: { type: Type.STRING }
              },
              required: ["message", "severity"]
            }
          }
        }
      });

      const rawIssues = JSON.parse(response.text || "[]");

      return rawIssues.map((issue: any, index: number) => ({
        id: `plaus-${Date.now()}-${index}`,
        type: 'PLAUSIBILITY',
        field: issue.field || 'Allgemein',
        message: issue.message,
        suggestion: issue.suggestion,
        severity: issue.severity
      }));

    } catch (error) {
      console.error("AI Plausibility check failed:", error);
      return this.mockPlausibilityCheck(data);
    }
  }

  // --- HELPERS & MOCKS ---

  private extractStringFields(data: any): Record<string, string> {
    const res: Record<string, string> = {};
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string' && value.length > 3 && !['id', 'roleColor', 'statusColor'].includes(key)) {
        res[key] = value;
      }
    }
    return res;
  }

  private mockSpellCheck(data: any): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];
    if (data.description && /poliziei/i.test(data.description)) {
      issues.push({ id: 'm1', type: 'SPELLING', severity: 'LOW', field: 'description', message: 'Tippfehler gefunden: "Poliziei"', suggestion: 'Polizei' });
    }
    if (data.sachverhalt && /^[a-z]/.test(data.sachverhalt)) {
      issues.push({ id: 'm2', type: 'SPELLING', severity: 'LOW', field: 'sachverhalt', message: 'Satzbeginn klein geschrieben.', suggestion: data.sachverhalt.charAt(0).toUpperCase() + data.sachverhalt.slice(1) });
    }
    return issues;
  }

  private mockPlausibilityCheck(data: any): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];
    if (data.birthDate && new Date(data.birthDate) > new Date()) {
      issues.push({ id: 'p1', type: 'PLAUSIBILITY', severity: 'HIGH', field: 'birthDate', message: 'Geburtsdatum liegt in der Zukunft.' });
    }
    if (!data.address && data.role === 'Beschuldigter') {
      issues.push({ id: 'p2', type: 'PLAUSIBILITY', severity: 'MEDIUM', field: 'address', message: 'Beschuldigter ohne Anschrift.', suggestion: 'Aufenthaltsermittlung einleiten' });
    }
    return issues;
  }
}

export const aiService = new AiAnalysisService();
