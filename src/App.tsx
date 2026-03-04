import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import { LayoutDashboard, FileText, BarChart3, Settings, LogOut } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans">
      {/* Sidebar de Navigation */}
      <aside className="w-72 bg-primary text-white flex flex-col shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center font-bold text-xl">H1</div>
            <h1 className="text-xl font-bold tracking-tight">RH FACULTÉ</h1>
          </div>
          <p className="text-blue-300 text-xs uppercase tracking-widest font-semibold text-[10px]">Settat - Hassan 1er</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-secondary text-white shadow-lg' : 'hover:bg-white/10 text-blue-100'}`}
          >
            <LayoutDashboard size={20} /> <span className="font-medium">Tableau de bord</span>
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === 'stats' ? 'bg-secondary text-white shadow-lg' : 'hover:bg-white/10 text-blue-100'}`}
          >
            <BarChart3 size={20} /> <span className="font-medium">Statistiques</span>
          </button>
          <button 
            onClick={() => setActiveTab('docs')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === 'docs' ? 'bg-secondary text-white shadow-lg' : 'hover:bg-white/10 text-blue-100'}`}
          >
            <FileText size={20} /> <span className="font-medium">Documents</span>
          </button>
        </nav>

        <div className="p-6 border-t border-white/10">
          <button className="flex items-center gap-4 px-4 py-2 text-red-300 hover:text-red-100 transition-colors w-full">
            <LogOut size={20} /> <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'stats' && <div className="p-10 text-primary font-bold">Analyse des effectifs en cours...</div>}
        {activeTab === 'docs' && <div className="p-10 text-primary font-bold">Archives des attestations...</div>}
      </main>
    </div>
  );
}

export default App;