
import React, { useState, useEffect } from 'react';
import { ViewState, DailyRecord, UserProfile, VehicleSettings, Goals } from './types';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { EntryForm } from './components/EntryForm';
import { History } from './components/History';
import { Analytics } from './components/Analytics';
import { SettingsView } from './components/Settings';
import { AICoach } from './components/AICoach';
import { Auth } from './components/Auth';
import { StorageService } from './services/storage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Global Data State
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [goals, setGoals] = useState<Goals>({ daily: 0, weekly: 0, monthly: 0, yearly: 0 });
  const [vehicle, setVehicle] = useState<VehicleSettings | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  const [isLogged, setIsLogged] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initial Load
  useEffect(() => {
    const initApp = async () => {
      try {
        const u = await StorageService.getUser();
        if (u && u.name) {
          setUser(u);
          setIsLogged(true);
          
          // Load other data only if logged in
          const [recData, goalData, vehData] = await Promise.all([
            StorageService.getRecords(),
            StorageService.getGoals(),
            StorageService.getVehicle()
          ]);
          
          setRecords(recData);
          setGoals(goalData);
          setVehicle(vehData);
        }
      } catch (error) {
        console.error("Failed to load app data", error);
      } finally {
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  const handleLogin = async (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    setIsLogged(true);
    // Reload data on login
    const [recData, goalData, vehData] = await Promise.all([
      StorageService.getRecords(),
      StorageService.getGoals(),
      StorageService.getVehicle()
    ]);
    setRecords(recData);
    setGoals(goalData);
    setVehicle(vehData);
  };

  const handleSaveRecord = async (record: DailyRecord) => {
    await StorageService.saveRecord(record);
    const updatedRecords = await StorageService.getRecords();
    setRecords(updatedRecords);
    setCurrentView('dashboard');
  };

  const handleDeleteRecord = async (id: string) => {
    await StorageService.deleteRecord(id);
    const updatedRecords = await StorageService.getRecords();
    setRecords(updatedRecords);
  };

  // Callback to refresh global state when Settings change
  const handleSettingsUpdate = async () => {
      const [u, v, g] = await Promise.all([
          StorageService.getUser(),
          StorageService.getVehicle(),
          StorageService.getGoals()
      ]);
      if (u) setUser(u);
      if (v) setVehicle(v);
      if (g) setGoals(g);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-app-yellow"></div>
      </div>
    );
  }

  if (!isLogged) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      {currentView === 'dashboard' && (
        <Dashboard 
          records={records} 
          goals={goals} 
          onAddRecord={() => setCurrentView('entry')} 
        />
      )}
      
      {currentView === 'entry' && (
        <EntryForm 
          onSave={handleSaveRecord} 
          onCancel={() => setCurrentView('dashboard')} 
        />
      )}
      
      {currentView === 'history' && (
        <History records={records} onDelete={handleDeleteRecord} />
      )}
      
      {currentView === 'analytics' && (
        <Analytics records={records} />
      )}
      
      {currentView === 'settings' && (
        <SettingsView onUpdate={handleSettingsUpdate} />
      )}

      {currentView === 'coach' && (
        <AICoach 
          records={records} 
          goals={goals} 
          vehicle={vehicle}
        />
      )}
    </Layout>
  );
};

export default App;
