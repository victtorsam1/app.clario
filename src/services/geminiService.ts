import { GoogleGenAI } from "@google/genai";
import { Patient, ClinicalEvent, ToothStatus } from "../types";

// Initialize AI with the environment key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzePatientCase(patient: Patient) {
  const historyText = patient.history?.map(h => `- ${h.date}: ${h.description} (por ${h.professional})`).join('\n') || 'Sem histórico registrado.';
  const toothText = patient.odontogram?.map(t => `- Dente ${t.id}: ${t.condition}`).join('\n') || 'Sem mapa dental registrado.';

  const prompt = `
    Você é um assistente odontológico sênior (Odonto-AI). 
    Analise os dados do paciente abaixo e forneça uma análise clínica estruturada em Português do Brasil.

    PACIENTE: ${patient.nome}
    HISTÓRICO CLÍNICO:
    ${historyText}

    MAPA DENTAL (ODONTOGRAMA):
    ${toothText}

    Responda em formato JSON com a seguinte estrutura:
    {
      "summary": "Resumo clínico técnico conciso.",
      "priorities": ["Lista de prioridades de tratamento"],
      "patientSpeech": "Explicação amigável em termos simples para o paciente entender a necessidade do tratamento."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Erro ao analisar caso com IA:", error);
    throw new Error("Não foi possível gerar a análise no momento.");
  }
}
