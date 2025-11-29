
export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  username: string;
  cpf: string;
  avatar: string; // URL or Base64 string
}

export interface VehicleSettings {
  brand: string;
  modelName: string;
  year: number;
  consumption: number; // km/L (Default)
  fuelPrice: number; // R$/L (Default)
}

export interface Goals {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}

export interface Costs {
  food: number;
  tolls: number;
  parking: number;
  cleaning: number;
  maintenance: number;
  other: number;
  fuel: number; // Calculated automatically
}

export interface Earnings {
  gross: number;
  tips: number;
  sales: number; // Items sold in car
  bonus: number;
  other: number;
}

export type Platform = 'Uber' | '99' | 'InDrive' | 'Other' | 'Both';

export interface DailyRecord {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  
  // Time Tracking
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  totalHours: number; // Calculated duration
  hourlyRate: number; // Calculated profit/hour

  platform: Platform;
  km: number;
  // Specific fuel data for this record
  usedConsumption: number; 
  usedFuelPrice: number;
  
  earnings: Earnings;
  costs: Costs;
  notes?: string;
  // Computed values saved for history
  totalEarnings: number;
  totalCosts: number;
  netProfit: number;
  profitPerKm: number;
}

export type ViewState = 'dashboard' | 'entry' | 'history' | 'analytics' | 'settings' | 'coach';
