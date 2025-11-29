import React, { useState } from 'react';
import { DailyRecord, Goals, VehicleSettings } from '../types';
import { GeminiService } from '../services/geminiService';
import { Bot, Send, Sparkles } from 'lucide-react';

interface AICoachProps {
  records: DailyRecord[];
  goals: Goals;
  vehicle: VehicleSettings | null;
}

export const AICoach: React.FC<AICoachProps> = ({ records, goals, vehicle }) => {
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');

  const handleAsk = async () => {
    if (loading) return;
    setLoading(true);
    setResponse('');
    
    const answer = await GeminiService.analyzePerformance(records, goals, vehicle, input);
    setResponse(answer);
    setLoading(false);
  };

  return (
    <div className="p-4 flex flex-col h-full bg-app-black relative pb-32">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-app-yellow p-3 rounded-full text-black">
          <Bot size={28} />
        </div>
        <div>
           <h2 className="text-xl font-bold text-white">Driver Coach</h2>
           <p className="text-xs text-gray-400">Inteligência Artificial (Gemini)</p>
        </div>
      </div>

      <div className="flex-1 bg-app-card rounded-xl p-4 border border-gray-800 overflow-y-auto mb-4 min-h-[300px] flex flex-col">
        {!response && !loading && (
          <div className="text-center text-gray-500 my-auto">
            <Sparkles className="mx-auto mb-2 text-app-yellow opacity-50" size={32} />
            <p>Pergunte sobre seus lucros, peça dicas para economizar combustível ou pergunte como atingir sua meta.</p>
          </div>
        )}
        
        {loading && (
           <div className="space-y-2 animate-pulse my-auto">
             <div className="h-2 bg-gray-700 rounded w-3/4 mx-auto"></div>
             <div className="h-2 bg-gray-700 rounded w-1/2 mx-auto"></div>
             <p className="text-center text-xs text-app-yellow mt-2">Analisando seus dados...</p>
           </div>
        )}

        {response && (
          <div className="prose prose-invert prose-sm text-gray-200 whitespace-pre-line">
            {response}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex: Como posso lucrar mais hoje?"
          className="flex-1 bg-app-card border border-gray-700 rounded-lg p-3 text-white focus:border-app-yellow outline-none"
        />
        <button 
          onClick={handleAsk}
          disabled={loading}
          className="bg-app-yellow text-black p-3 rounded-lg font-bold hover:bg-app-yellowHover disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};