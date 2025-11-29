import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, PlusCircle, PieChart, History, Settings, Bot } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const NavItem = ({ 
  view, 
  current, 
  icon: Icon, 
  label, 
  onClick 
}: { 
  view: ViewState; 
  current: ViewState; 
  icon: any; 
  label: string; 
  onClick: (v: ViewState) => void 
}) => {
  const isActive = view === current;
  return (
    <button
      onClick={() => onClick(view)}
      className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
        isActive ? 'text-app-yellow' : 'text-gray-500 hover:text-white'
      } transition-colors duration-200`}
    >
      <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  return (
    <div className="flex flex-col h-screen bg-app-black text-white font-sans overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        <div className="max-w-md mx-auto min-h-full bg-app-black shadow-2xl relative">
             {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-app-card border-t border-gray-800 h-20 z-50">
        <div className="max-w-md mx-auto h-full grid grid-cols-5 px-2">
          <NavItem view="dashboard" current={currentView} icon={LayoutDashboard} label="Início" onClick={setView} />
          <NavItem view="history" current={currentView} icon={History} label="Histórico" onClick={setView} />
          
          <div className="flex items-center justify-center -mt-6">
            <button 
              onClick={() => setView('entry')}
              className="bg-app-yellow text-black rounded-full p-4 shadow-[0_0_15px_rgba(255,215,0,0.4)] hover:scale-105 transition-transform"
            >
              <PlusCircle size={32} />
            </button>
          </div>

          <NavItem view="analytics" current={currentView} icon={PieChart} label="Análises" onClick={setView} />
          {/* Using Bot icon for AI Assistant/Settings group conceptually, usually settings is last but let's put Settings last */}
          <NavItem view="settings" current={currentView} icon={Settings} label="Ajustes" onClick={setView} />
        </div>
      </nav>
      
      {/* Floating AI Action Button (Top Right) */}
      <button 
         onClick={() => setView('coach')}
         className="fixed bottom-24 right-4 bg-app-card border border-app-yellow text-app-yellow p-3 rounded-full shadow-lg z-40 hover:bg-app-yellow hover:text-black transition-colors"
      >
        <Bot size={24} />
      </button>
    </div>
  );
};