
import React from 'react';
import { DailyRecord } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

interface AnalyticsProps {
  records: DailyRecord[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-app-card border border-gray-700 p-2 rounded shadow text-xs">
        <p className="text-white font-bold">{label}</p>
        <p className="text-app-yellow">
          {`Lucro: R$ ${Number(payload[0].value).toFixed(2)}`}
        </p>
      </div>
    );
  }
  return null;
};

export const Analytics: React.FC<AnalyticsProps> = ({ records }) => {
  // Sort records by date for the chart
  const sorted = [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7); // Last 7 entries
  
  const barData = sorted.map(r => ({
    date: new Date(r.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    profit: r.netProfit,
    gross: r.totalEarnings
  }));

  // Platform Split
  const platformData = [
    { name: 'Uber', value: records.filter(r => r.platform === 'Uber').length },
    { name: '99', value: records.filter(r => r.platform === '99').length },
    { name: 'InDrive', value: records.filter(r => r.platform === 'InDrive').length },
    { name: 'Outros', value: records.filter(r => r.platform === 'Other').length },
    { name: 'Múltiplas', value: records.filter(r => r.platform === 'Both').length },
  ].filter(d => d.value > 0);

  // Uber(Yellow), 99(White), InDrive(Green), Other(Gray), Both(Orange)
  const COLORS = ['#FFD700', '#F3F3F3', '#ACFFAD', '#A0A0A0', '#FF8800'];

  return (
    <div className="p-4 space-y-8 pb-32">
      <h2 className="text-2xl font-bold text-white mb-2">Análises</h2>

      {/* Daily Profit Chart */}
      <div className="bg-app-card p-4 rounded-xl border border-gray-800">
        <h3 className="text-sm text-gray-400 mb-4">Lucro Líquido (Últimos dias)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="date" stroke="#666" tick={{fill: '#666', fontSize: 10}} />
              <YAxis stroke="#666" tick={{fill: '#666', fontSize: 10}} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
              <Bar dataKey="profit" fill="#FFD700" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Platform Distribution */}
      {platformData.length > 0 && (
        <div className="bg-app-card p-4 rounded-xl border border-gray-800">
           <h3 className="text-sm text-gray-400 mb-4">Uso de Plataforma</h3>
           <div className="h-64 w-full flex justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={platformData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={80}
                   fill="#8884d8"
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {platformData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Legend verticalAlign="bottom" height={36} />
                 <Tooltip />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </div>
      )}
    </div>
  );
};
