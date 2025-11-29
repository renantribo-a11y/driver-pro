
import React, { useState, useEffect } from 'react';
import { DailyRecord, VehicleSettings, Platform } from '../types';
import { Save, X, Fuel, Info, Clock } from 'lucide-react';
import { StorageService } from '../services/storage';

interface EntryFormProps {
  onSave: (record: DailyRecord) => void;
  onCancel: () => void;
  existingRecord?: DailyRecord | null;
}

const InputGroup = ({ label, val, setVal, type="number", placeholder="0.00", icon: Icon, step="0.01" }: any) => (
  <div className="flex flex-col relative">
    <label className="text-xs text-gray-500 mb-1 flex items-center gap-1">
      {Icon && <Icon size={12} />} {label}
    </label>
    <input 
      type={type} 
      value={val} 
      onChange={(e) => setVal(e.target.value)} 
      placeholder={placeholder}
      step={step}
      className="bg-app-dark border border-gray-800 rounded-lg p-3 text-white focus:border-app-yellow focus:ring-1 focus:ring-app-yellow outline-none transition-all w-full"
    />
  </div>
);

export const EntryForm: React.FC<EntryFormProps> = ({ onSave, onCancel, existingRecord }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  
  const [platform, setPlatform] = useState<Platform>('Both');
  const [km, setKm] = useState<string>('');
  
  const [currentConsumption, setCurrentConsumption] = useState<string>('');
  const [currentFuelPrice, setCurrentFuelPrice] = useState<string>('');

  const [gross, setGross] = useState<string>('');
  const [tips, setTips] = useState<string>('');
  const [sales, setSales] = useState<string>('');
  const [bonus, setBonus] = useState<string>('');
  const [otherEarnings, setOtherEarnings] = useState<string>('');
  
  const [food, setFood] = useState<string>('');
  const [tolls, setTolls] = useState<string>('');
  const [parking, setParking] = useState<string>('');
  const [cleaning, setCleaning] = useState<string>('');
  const [maintenance, setMaintenance] = useState<string>('');
  const [otherCosts, setOtherCosts] = useState<string>('');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initData = async () => {
      const v = await StorageService.getVehicle();
      
      if (existingRecord) {
        setDate(existingRecord.date);
        setStartTime(existingRecord.startTime || '');
        setEndTime(existingRecord.endTime || '');
        setPlatform(existingRecord.platform);
        setKm(existingRecord.km.toString());
        
        setCurrentConsumption(existingRecord.usedConsumption?.toString() || v?.consumption.toString() || '');
        setCurrentFuelPrice(existingRecord.usedFuelPrice?.toString() || v?.fuelPrice.toString() || '');

        setGross(existingRecord.earnings.gross.toString());
        setTips(existingRecord.earnings.tips.toString());
        setSales(existingRecord.earnings.sales.toString());
        setBonus(existingRecord.earnings.bonus.toString());
        setOtherEarnings(existingRecord.earnings.other.toString());
        
        setFood(existingRecord.costs.food.toString());
        setTolls(existingRecord.costs.tolls.toString());
        setParking(existingRecord.costs.parking.toString());
        setCleaning(existingRecord.costs.cleaning.toString());
        setMaintenance(existingRecord.costs.maintenance.toString());
        setOtherCosts(existingRecord.costs.other.toString());
      } else if (v) {
        setCurrentConsumption(v.consumption.toString());
        setCurrentFuelPrice(v.fuelPrice.toString());
      }
      setLoading(false);
    };
    
    initData();
  }, [existingRecord]);

  const calculateDuration = (start: string, end: string): number => {
    if (!start || !end) return 0;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    
    let startMin = startH * 60 + startM;
    let endMin = endH * 60 + endM;
    
    if (endMin < startMin) {
      endMin += 24 * 60;
    }
    
    return (endMin - startMin) / 60;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const kmVal = parseFloat(km) || 0;
    const consumptionVal = parseFloat(currentConsumption) || 0;
    const fuelPriceVal = parseFloat(currentFuelPrice) || 0;

    if (consumptionVal === 0 && kmVal > 0) {
        alert("O consumo do veículo não pode ser zero.");
        return;
    }
    
    const fuelCost = consumptionVal > 0 ? (kmVal / consumptionVal) * fuelPriceVal : 0;

    const earnings = {
      gross: parseFloat(gross) || 0,
      tips: parseFloat(tips) || 0,
      sales: parseFloat(sales) || 0,
      bonus: parseFloat(bonus) || 0,
      other: parseFloat(otherEarnings) || 0,
    };

    const costs = {
      food: parseFloat(food) || 0,
      tolls: parseFloat(tolls) || 0,
      parking: parseFloat(parking) || 0,
      cleaning: parseFloat(cleaning) || 0,
      maintenance: parseFloat(maintenance) || 0,
      other: parseFloat(otherCosts) || 0,
      fuel: fuelCost,
    };

    const totalEarnings = Object.values(earnings).reduce((a, b) => a + b, 0);
    const totalCosts = Object.values(costs).reduce((a, b) => a + b, 0);
    const netProfit = totalEarnings - totalCosts;
    const profitPerKm = kmVal > 0 ? netProfit / kmVal : 0;

    const totalHours = calculateDuration(startTime, endTime);
    const hourlyRate = totalHours > 0 ? netProfit / totalHours : 0;

    const record: DailyRecord = {
      id: existingRecord?.id || Date.now().toString(),
      date,
      startTime,
      endTime,
      totalHours,
      hourlyRate,
      platform,
      km: kmVal,
      usedConsumption: consumptionVal,
      usedFuelPrice: fuelPriceVal,
      earnings,
      costs,
      totalEarnings,
      totalCosts,
      netProfit,
      profitPerKm
    };

    onSave(record);
  };

  if (loading) {
     return <div className="p-10 text-center text-gray-500">Carregando dados...</div>;
  }

  return (
    <div className="p-4 bg-app-black min-h-full pb-32">
      <div className="flex justify-between items-center mb-6 sticky top-0 bg-app-black z-10 py-2 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white">Registrar Dia</h2>
        <button onClick={onCancel} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <InputGroup label="Data" type="date" val={date} setVal={setDate} step="" />
             <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">Plataforma</label>
              <select 
                value={platform} 
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="bg-app-dark border border-gray-800 rounded-lg p-3 text-white outline-none focus:border-app-yellow h-[50px]"
              >
                <option value="Both">Múltiplas / Todas</option>
                <option value="Uber">Uber</option>
                <option value="99">99</option>
                <option value="InDrive">InDrive</option>
                <option value="Other">Outros</option>
              </select>
            </div>
          </div>

          <div className="bg-app-card border border-gray-800 p-3 rounded-xl">
             <h3 className="text-xs text-gray-400 mb-2 flex items-center gap-1">
               <Clock size={12} /> Jornada de Trabalho
             </h3>
             <div className="grid grid-cols-2 gap-3">
               <InputGroup label="Início" type="time" val={startTime} setVal={setStartTime} step="" />
               <InputGroup label="Fim" type="time" val={endTime} setVal={setEndTime} step="" />
             </div>
          </div>

          <div className="w-full">
             <InputGroup label="KM Total Rodado" val={km} setVal={setKm} placeholder="Ex: 150" />
          </div>
        </section>

        <section className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
           <h3 className="text-app-yellow font-bold mb-3 flex items-center gap-2 text-sm uppercase">
             <Fuel size={16} /> Dados de Combustível (Hoje)
           </h3>
           <div className="grid grid-cols-2 gap-3">
              <InputGroup 
                label="Consumo (km/L)" 
                val={currentConsumption} 
                setVal={setCurrentConsumption} 
                placeholder="Ex: 10" 
              />
              <InputGroup 
                label="Preço (R$/L)" 
                val={currentFuelPrice} 
                setVal={setCurrentFuelPrice} 
                placeholder="Ex: 5.59" 
              />
           </div>
           <p className="text-[10px] text-gray-500 mt-2 flex items-center gap-1">
             <Info size={10} /> Ajuste se o consumo mudou hoje (ar condicionado, trânsito).
           </p>
        </section>

        <section>
          <h3 className="text-app-success font-bold mb-3 border-l-4 border-app-success pl-2 uppercase text-sm">Ganhos</h3>
          <div className="grid grid-cols-2 gap-3">
            <InputGroup label="Bruto App" val={gross} setVal={setGross} />
            <InputGroup label="Caixinhas" val={tips} setVal={setTips} />
            <InputGroup label="Vendas" val={sales} setVal={setSales} />
            <InputGroup label="Bônus" val={bonus} setVal={setBonus} />
            <div className="col-span-2">
              <InputGroup label="Outros Ganhos" val={otherEarnings} setVal={setOtherEarnings} />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-app-danger font-bold mb-3 border-l-4 border-app-danger pl-2 uppercase text-sm">Custos Extras</h3>
          <div className="grid grid-cols-2 gap-3">
            <InputGroup label="Alimentação" val={food} setVal={setFood} />
            <InputGroup label="Pedágio" val={tolls} setVal={setTolls} />
            <InputGroup label="Estacionamento" val={parking} setVal={setParking} />
            <InputGroup label="Lavagem" val={cleaning} setVal={setCleaning} />
            <InputGroup label="Manutenção" val={maintenance} setVal={setMaintenance} />
            <InputGroup label="Outros" val={otherCosts} setVal={setOtherCosts} />
          </div>
        </section>

        <button 
          type="submit" 
          className="w-full bg-app-yellow text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:bg-app-yellowHover sticky bottom-24 transition-transform active:scale-95"
        >
          <Save size={20} />
          Salvar Dados
        </button>
      </form>
    </div>
  );
};
