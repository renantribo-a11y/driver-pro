
import { UserProfile, VehicleSettings, Goals, DailyRecord } from '../types';

const KEYS = {
  USER: 'driverpro_user',
  VEHICLE: 'driverpro_vehicle',
  GOALS: 'driverpro_goals',
  RECORDS: 'driverpro_records',
};

// --- CONFIGURAÇÃO DA API ---
// Para usar um backend real, insira a URL aqui. Ex: "https://api.meuapp.com"
// Se deixar vazio, o app usará o LocalStorage do navegador.
const API_BASE_URL = ""; 
// ---------------------------

const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=DriverPro";

const apiRequest = async (endpoint: string, method: string = 'GET', body?: any) => {
  if (!API_BASE_URL) return null;
  try {
    const headers = { 'Content-Type': 'application/json' };
    const config: RequestInit = { method, headers };
    if (body) config.body = JSON.stringify(body);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    if (!response.ok) throw new Error('API Error');
    return await response.json();
  } catch (error) {
    console.error("API Request Failed:", error);
    return null;
  }
};

export const StorageService = {
  // USER
  getUser: async (): Promise<UserProfile | null> => {
    if (API_BASE_URL) {
      // Exemplo: GET /users/me
      return await apiRequest('/users/me'); 
    }
    
    // Local Fallback
    const data = localStorage.getItem(KEYS.USER);
    if (!data) return null;
    const parsed = JSON.parse(data);
    if (!parsed.avatar) parsed.avatar = DEFAULT_AVATAR;
    return parsed;
  },

  saveUser: async (user: UserProfile): Promise<void> => {
    if (API_BASE_URL) {
      await apiRequest('/users/me', 'PUT', user);
      return;
    }
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  // VEHICLE
  getVehicle: async (): Promise<VehicleSettings | null> => {
    if (API_BASE_URL) {
      return await apiRequest('/vehicle');
    }

    const data = localStorage.getItem(KEYS.VEHICLE);
    if (!data) return null;
    
    const parsed = JSON.parse(data);
    // Migration check
    if (!parsed.brand) {
        return {
            brand: 'Outra',
            modelName: parsed.model || 'Desconhecido',
            year: new Date().getFullYear(),
            consumption: parsed.consumption || 10,
            fuelPrice: parsed.fuelPrice || 5.50
        };
    }
    return parsed;
  },

  saveVehicle: async (vehicle: VehicleSettings): Promise<void> => {
    if (API_BASE_URL) {
      await apiRequest('/vehicle', 'PUT', vehicle);
      return;
    }
    localStorage.setItem(KEYS.VEHICLE, JSON.stringify(vehicle));
  },

  // GOALS
  getGoals: async (): Promise<Goals> => {
    if (API_BASE_URL) {
       const goals = await apiRequest('/goals');
       return goals || { daily: 300, weekly: 1500, monthly: 6000, yearly: 72000 };
    }

    const data = localStorage.getItem(KEYS.GOALS);
    return data ? JSON.parse(data) : { daily: 300, weekly: 1500, monthly: 6000, yearly: 72000 };
  },

  saveGoals: async (goals: Goals): Promise<void> => {
    if (API_BASE_URL) {
      await apiRequest('/goals', 'PUT', goals);
      return;
    }
    localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  },

  // RECORDS
  getRecords: async (): Promise<DailyRecord[]> => {
    if (API_BASE_URL) {
      const records = await apiRequest('/records');
      return records || [];
    }

    const data = localStorage.getItem(KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  },

  saveRecord: async (record: DailyRecord): Promise<void> => {
    if (API_BASE_URL) {
       // Se o registro já tem ID e existe, seria PUT, se novo POST. 
       // Simplificando para exemplo: POST /records
       await apiRequest('/records', 'POST', record);
       return;
    }

    const records = await StorageService.getRecords();
    const existingIndex = records.findIndex(r => r.id === record.id);
    if (existingIndex >= 0) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
  },

  deleteRecord: async (id: string): Promise<void> => {
    if (API_BASE_URL) {
      await apiRequest(`/records/${id}`, 'DELETE');
      return;
    }

    const records = await StorageService.getRecords();
    const newRecords = records.filter(r => r.id !== id);
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(newRecords));
  }
};
