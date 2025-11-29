
import React from 'react';
import { DailyRecord } from '../types';
import { Trash2, TrendingUp, TrendingDown, MapPin, Clock } from 'lucide-react';

interface HistoryProps {
  records: DailyRecord[];
  onDelete: (id: string) => void;
}

const getPlatformLabel = (platform: string) => {
  switch (platform) {
    case 'Both': return 'Uber + 99 / Múltiplas';
    case 'InDrive': return 'InDrive';
    case 'Other': return 'Outros';
    default: return platform;
  }
};

export const History: React.FC<HistoryProps> = ({ records, onDelete }) => {
  // Sort by date desc
  const sortedRecords = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (records.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-gray-500">
        <MapPin size={48} className="mb-4 text-gray-700" />
        <p>Nenhum registro encontrado.</p>
        <p className="text-sm">Comece seu dia clicando em +</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold text-white mb-4">Histórico de Corridas</h2>
      
      {sortedRecords.map((record) => (
        <div key={record.id} className="bg-app-card rounded-xl p-4 border border-gray-800 shadow-sm relative overflow-hidden">
           {/* Color stripe based on profit */}
           <div className={`absolute left-0 top-0 bottom-0 w-1 ${record.netProfit >= 0 ? 'bg-app-success' : 'bg-app-danger'}`}></div>
           
           <div className="pl-3">
             <div className="flex justify-between items-start mb-2">
               <div>
                 <span className="text-gray-400 text-xs">{new Date(record.date).toLocaleDateString('pt-BR')}</span>
                 <h3 className="text-white font-bold text-lg">{getPlatformLabel(record.platform)}</h3>
                 
                 {/* Time Info */}
                 {(record.startTime && record.endTime) && (
                   <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                     <Clock size={10} />
                     <span>{record.startTime} - {record.endTime}</span>
                     <span className="bg-gray-800 px-1.5 rounded text-[10px] text-gray-300">
                       {record.totalHours.toFixed(1)}h
                     </span>
                   </div>
                 )}
               </div>
               <div className="text-right">
                 <span className={`block font-bold text-lg ${record.netProfit >= 0 ? 'text-app-success' : 'text-app-danger'}`}>
                   R$ {record.netProfit.toFixed(2)}
                 </span>
                 <span className="text-[10px] text-gray-500">LUCRO LÍQUIDO</span>
               </div>
             </div>

             <div className="grid grid-cols-4 gap-2 mt-3 text-xs text-gray-300 border-t border-gray-800 pt-3">
                <div>
                  <span className="block text-gray-500 text-[10px]">KM</span>
                  {record.km}
                </div>
                <div>
                  <span className="block text-gray-500 text-[10px]">CUSTOS</span>
                  {record.totalCosts.toFixed(0)}
                </div>
                <div>
                   <span className="block text-gray-500 text-[10px]">R$/KM</span>
                   {record.profitPerKm.toFixed(2)}
                </div>
                <div>
                   <span className="block text-gray-500 text-[10px]">R$/H</span>
                   <span className="text-app-yellow">{record.hourlyRate ? record.hourlyRate.toFixed(2) : '-'}</span>
                </div>
             </div>
             
             <button 
                onClick={() => {
                  if(confirm("Deseja apagar este registro?")) onDelete(record.id);
                }}
                className="absolute bottom-2 right-2 p-2 text-gray-700 hover:text-red-500"
             >
               <Trash2 size={16} />
             </button>
           </div>
        </div>
      ))}
      
      <div className="pt-4 pb-20 text-center">
        <button className="text-app-yellow text-sm font-medium border border-app-yellow rounded px-4 py-2 hover:bg-app-yellow hover:text-black transition-colors">
          Exportar Excel (Mock)
        </button>
      </div>
    </div>
  );
};
