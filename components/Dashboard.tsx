
import React, { useMemo, useState, useEffect } from 'react';
import { DailyRecord, Goals, UserProfile } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Navigation, Clock } from 'lucide-react';
import { StorageService } from '../services/storage';

interface DashboardProps {
  records: DailyRecord[];
  goals: Goals;
  onAddRecord: () => void;
}

const StatCard = ({ label, value, subValue, type = 'neutral' }: { label: string, value: string, subValue?: string, type?: 'success' | 'danger' | 'neutral' }) => {
  let colorClass = 'text-white';
  if (type === 'success') colorClass = 'text-app-success';
  if (type === 'danger') colorClass = 'text-app-danger';
  if (type === 'neutral') colorClass = 'text-app-yellow';

  return (
    <div className="bg-app-card p-4 rounded-xl border border-gray-800 flex flex-col justify-between h-28 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full -mr-8 -mt-8 pointer-events-none group-hover:bg-app-yellow/10 transition-colors"></div>
      <span className="text-gray-400 text-xs uppercase tracking-wider font-semibold z-10">{label}</span>
      <div className="z-10">
        <h3 className={`text-2xl font-bold ${colorClass}`}>{value}</h3>
        {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
      </div>
    </div>
  );
};

const ProgressBar = ({ current, target, label }: { current: number, target: number, label: string }) => {
  const percent = target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;
  return (
    <div className="mb-4">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-300">{label}</span>
        <span className="text-app-yellow font-mono">{percent.toFixed(0)}%</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-2.5">
        <div 
          className="bg-app-yellow h-2.5 rounded-full transition-all duration-500" 
          style={{ width: `${percent}%` }}
        ></div>
      </div>
      <div className="flex justify-between text-[10px] text-gray-500 mt-1">
        <span>R$ {current.toFixed(2)}</span>
        <span>Meta: R$ {target.toFixed(2)}</span>
      </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ records, goals, onAddRecord }) => {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const u = await StorageService.getUser();
      setUser(u);
    };
    loadUser();
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const todayStats = useMemo(() => {
    const todaysRecords = records.filter(r => r.date === today);
    return todaysRecords.reduce((acc, curr) => ({
      km: acc.km + curr.km,
      gross: acc.gross + curr.totalEarnings,
      costs: acc.costs + curr.totalCosts,
      profit: acc.profit + curr.netProfit,
      hours: acc.hours + (curr.totalHours || 0)
    }), { km: 0, gross: 0, costs: 0, profit: 0, hours: 0 });
  }, [records, today]);

  const weeklyProfit = useMemo(() => {
    return records.slice(-7).reduce((sum, r) => sum + r.netProfit, 0);
  }, [records]);
  
  const monthlyProfit = useMemo(() => {
     const currentMonth = new Date().toISOString().substring(0, 7);
     return records
       .filter(r => r.date.startsWith(currentMonth))
       .reduce((sum, r) => sum + r.netProfit, 0);
  }, [records]);

  const profitPerKm = todayStats.km > 0 ? todayStats.profit / todayStats.km : 0;
  const profitPerHour = todayStats.hours > 0 ? todayStats.profit / todayStats.hours : 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header with Avatar */}
      <header className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Olá, {user?.name?.split(' ')[0] || 'Motorista'}
          </h1>
          <p className="text-gray-400 text-sm">Resumo de hoje ({new Date().toLocaleDateString('pt-BR')})</p>
        </div>
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-app-yellow overflow-hidden bg-gray-800">
             <img 
               src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=DriverPro'} 
               alt="User" 
               className="w-full h-full object-cover" 
             />
          </div>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          label="Lucro Líquido" 
          value={`R$ ${todayStats.profit.toFixed(2)}`} 
          type={todayStats.profit >= 0 ? 'success' : 'danger'}
        />
         <StatCard 
          label="Horas Trab." 
          value={`${todayStats.hours.toFixed(1)} h`} 
          subValue={`R$ ${profitPerHour.toFixed(2)} / h`}
        />
        <StatCard 
          label="KM Rodados" 
          value={`${todayStats.km.toFixed(1)} km`} 
        />
        <StatCard 
          label="Lucro / KM" 
          value={`R$ ${profitPerKm.toFixed(2)}`} 
          subValue="Eficiência"
        />
      </div>

      {/* Quick Action */}
      <button 
        onClick={onAddRecord}
        className="w-full bg-app-yellow hover:bg-app-yellowHover text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
      >
        <Navigation size={20} />
        Registrar Meu Dia
      </button>

      {/* Goals Section */}
      <div className="bg-app-card p-5 rounded-xl border border-gray-800">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="text-app-yellow" size={20} /> Metas Financeiras
        </h2>
        <ProgressBar current={todayStats.profit} target={goals.daily} label="Meta Diária" />
        <ProgressBar current={weeklyProfit} target={goals.weekly} label="Meta Semanal (7 dias)" />
        <ProgressBar current={monthlyProfit} target={goals.monthly} label="Meta Mensal" />
      </div>
    </div>
  );
};
