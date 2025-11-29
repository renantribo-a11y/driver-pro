
import { GoogleGenAI } from "@google/genai";
import { DailyRecord, Goals, VehicleSettings } from "../types";

// A chave da API deve ser configurada nas variáveis de ambiente do projeto como API_KEY.
// O valor fornecido (gen-lang-client-0430623198) parece ser um ID de projeto.
// Certifique-se de usar uma chave no formato 'AIza...' gerada no Google AI Studio.
const GEMINI_API_KEY = process.env.API_KEY || '';

export const GeminiService = {
  async analyzePerformance(
    records: DailyRecord[], 
    goals: Goals, 
    vehicle: VehicleSettings | null,
    question?: string
  ): Promise<string> {
    if (!GEMINI_API_KEY) return "Configuração necessária: Adicione sua API KEY (iniciada em AIza...) nas variáveis de ambiente.";

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    
    // Prepare context data
    const recentRecords = records.slice(-30); // Last 30 entries
    const contextData = JSON.stringify({
      vehicleData: vehicle ? {
        brand: vehicle.brand,
        model: vehicle.modelName,
        standardConsumption: vehicle.consumption
      } : 'Não informado',
      financialGoals: goals,
      last30DaysSummary: recentRecords.map(r => ({
        date: r.date,
        netProfit: r.netProfit,
        hoursWorked: r.totalHours,
        platform: r.platform
      }))
    });

    const systemInstruction = `
      Você é o "Driver Coach", um especialista financeiro e parceiro estratégico para motoristas de aplicativo (Uber/99/InDrive).
      
      Seu objetivo é analisar os dados financeiros do motorista e dar dicas curtas, práticas e motivadoras para aumentar o lucro e reduzir custos.
      
      Diretrizes:
      - Fale de motorista para motorista (linguagem direta, profissional mas acessível).
      - Use negrito para destacar valores monetários e números importantes.
      - Se o lucro estiver baixo, sugira estratégias (horários, locais, economia de combustível).
      - Se o motorista atingiu metas, parabenize.
      - Evite explicações óbvias demais. Vá direto ao ponto.
    `;

    const userPrompt = `
      Contexto dos meus dados recentes (JSON):
      ${contextData}

      ${question ? `Minha pergunta específica: "${question}"` : 'Faça uma análise rápida do meu desempenho recente e me dê uma dica de ouro para lucrar mais amanhã.'}
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7, // Criatividade equilibrada
        },
        contents: userPrompt,
      });
      return response.text || "O Coach está analisando a rota... tente novamente em instantes.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Erro de comunicação com o Coach. Verifique sua chave de API e conexão.";
    }
  }
};
