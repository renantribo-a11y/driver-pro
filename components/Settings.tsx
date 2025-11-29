
import React, { useState, useEffect } from 'react';
import { UserProfile, VehicleSettings, Goals } from '../types';
import { StorageService } from '../services/storage';
import { Save, User, Car, Target, CheckCircle, ChevronDown, Camera, RefreshCw } from 'lucide-react';
import { CAR_BRANDS, CAR_MODELS, getYears } from '../services/carData';

interface SettingsProps {
    onUpdate?: () => void;
}

const TabButton = ({ id, label, icon: Icon, activeTab, setActiveTab }: any) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`flex-1 py-3 flex items-center justify-center gap-2 text-sm font-medium border-b-2 transition-colors ${
      activeTab === id 
      ? 'border-app-yellow text-app-yellow' 
      : 'border-transparent text-gray-500 hover:text-gray-300'
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);

const Input = ({ label, value, onChange, type="text" }: any) => (
  <div className="mb-4">
    <label className="block text-xs text-gray-500 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-app-card border border-gray-700 rounded-lg p-3 text-white focus:border-app-yellow outline-none transition-all"
    />
  </div>
);

const Select = ({ label, value, onChange, options, disabled = false }: any) => (
  <div className="mb-4">
    <label className="block text-xs text-gray-500 mb-1">{label}</label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full bg-app-card border border-gray-700 rounded-lg p-3 text-white focus:border-app-yellow outline-none transition-all appearance-none disabled:opacity-50"
      >
        <option value="" disabled>Selecione...</option>
        {options.map((opt: any) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
        <ChevronDown size={16} />
      </div>
    </div>
  </div>
);

export const SettingsView: React.FC<SettingsProps> = ({ onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'vehicle' | 'goals'>('profile');
  const [notification, setNotification] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState<UserProfile>({ name: '', email: '', phone: '', username: '', cpf: '', avatar: '' });
  
  const [vehicle, setVehicle] = useState<VehicleSettings>({ 
    brand: '', 
    modelName: '', 
    year: new Date().getFullYear(), 
    consumption: 10, 
    fuelPrice: 5.50 
  });
  
  const [goals, setGoals] = useState<Goals>({ daily: 300, weekly: 1500, monthly: 6000, yearly: 72000 });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [u, v, g] = await Promise.all([
           StorageService.getUser(),
           StorageService.getVehicle(),
           StorageService.getGoals()
        ]);
        if (u) setUser(u);
        if (v) setVehicle(v);
        if (g) setGoals(g);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
        if (activeTab === 'profile') await StorageService.saveUser(user);
        if (activeTab === 'vehicle') await StorageService.saveVehicle(vehicle);
        if (activeTab === 'goals') await StorageService.saveGoals(goals);
        
        if (onUpdate) onUpdate();

        setNotification("Salvo com sucesso!");
        setTimeout(() => setNotification(null), 3000);
    } finally {
        setLoading(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser({...user, avatar: reader.result as string});
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateAvatar = () => {
     const randomSeed = Math.random().toString(36).substring(7);
     setUser({...user, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`});
  };

  const availableModels = vehicle.brand ? (CAR_MODELS[vehicle.brand] || []) : [];
  const years = getYears();

  if (loading) return <div className="p-8 text-center text-gray-500">Carregando ajustes...</div>;

  return (
    <div className="p-4 min-h-full bg-app-black pb-32">
      <h2 className="text-2xl font-bold text-white mb-6">Configurações</h2>
      
      <div className="flex border-b border-gray-800 mb-6">
        <TabButton id="profile" label="Perfil" icon={User} activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabButton id="vehicle" label="Carro" icon={Car} activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabButton id="goals" label="Metas" icon={Target} activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      <div className="space-y-4">
        {activeTab === 'profile' && (
          <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
               <div className="relative">
                 <img 
                   src={user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=DriverPro'} 
                   alt="Profile" 
                   className="w-20 h-20 rounded-full border-2 border-app-yellow object-cover" 
                 />
                 <label className="absolute bottom-0 right-0 bg-app-card p-1.5 rounded-full border border-gray-600 cursor-pointer shadow hover:bg-gray-700">
                   <Camera size={14} className="text-white" />
                   <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                 </label>
               </div>
               <div>
                  <h3 className="text-white font-bold">{user.name || 'Motorista'}</h3>
                  <button onClick={handleGenerateAvatar} className="text-xs text-app-yellow flex items-center gap-1 hover:underline mt-1">
                    <RefreshCw size={10} /> Gerar nova foto IA
                  </button>
               </div>
            </div>

            <Input label="Nome Completo" value={user.name} onChange={(v: string) => setUser({...user, name: v})} />
            <Input label="E-mail" value={user.email} onChange={(v: string) => setUser({...user, email: v})} />
            <Input label="Nome de Usuário" value={user.username} onChange={(v: string) => setUser({...user, username: v})} />
            <Input label="WhatsApp" value={user.phone} onChange={(v: string) => setUser({...user, phone: v})} />
            <Input label="CPF" value={user.cpf} onChange={(v: string) => setUser({...user, cpf: v})} />
          </div>
        )}

        {activeTab === 'vehicle' && (
          <div className="animate-fade-in">
             <div className="bg-app-yellow/10 p-4 rounded-lg mb-4 text-sm text-app-yellow border border-app-yellow/20">
               Configure seu veículo principal. Os valores de consumo e preço serão usados como base.
             </div>
             
             <Select 
               label="Marca" 
               value={vehicle.brand} 
               options={CAR_BRANDS} 
               onChange={(val: string) => setVehicle({...vehicle, brand: val, modelName: ''})} 
             />
             
             <Select 
               label="Modelo" 
               value={vehicle.modelName} 
               options={availableModels} 
               disabled={!vehicle.brand}
               onChange={(val: string) => setVehicle({...vehicle, modelName: val})} 
             />
             
             <Select 
               label="Ano de Fabricação" 
               value={vehicle.year} 
               options={years} 
               onChange={(val: string) => setVehicle({...vehicle, year: parseInt(val)})} 
             />

             <div className="grid grid-cols-2 gap-3">
                <Input label="Consumo Padrão (km/L)" type="number" value={vehicle.consumption} onChange={(v: string) => setVehicle({...vehicle, consumption: parseFloat(v)})} />
                <Input label="Preço Combustível Padrão (R$/L)" type="number" value={vehicle.fuelPrice} onChange={(v: string) => setVehicle({...vehicle, fuelPrice: parseFloat(v)})} />
             </div>
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="animate-fade-in">
             <Input label="Meta Diária (R$)" type="number" value={goals.daily} onChange={(v: string) => setGoals({...goals, daily: parseFloat(v)})} />
             <Input label="Meta Semanal (R$)" type="number" value={goals.weekly} onChange={(v: string) => setGoals({...goals, weekly: parseFloat(v)})} />
             <Input label="Meta Mensal (R$)" type="number" value={goals.monthly} onChange={(v: string) => setGoals({...goals, monthly: parseFloat(v)})} />
          </div>
        )}

        <button 
          onClick={handleSave}
          className="w-full mt-6 bg-app-yellow text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-yellow-500 transition-colors"
        >
          <Save size={18} />
          Salvar Alterações
        </button>

        {notification && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-app-success text-white px-6 py-2 rounded-full shadow-lg flex items-center gap-2 animate-bounce z-50">
            <CheckCircle size={16} /> {notification}
          </div>
        )}
      </div>
    </div>
  );
};
