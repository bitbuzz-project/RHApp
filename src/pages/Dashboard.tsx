import React, { useEffect, useState } from 'react';
import { 
  Users, Upload, Search, FileText, Database, 
  GraduationCap, Briefcase, Filter 
} from 'lucide-react';
import AgentModal from '../components/AgentModal';

interface Agent {
  PPR: any;
  Nom: string;
  Prenom: string;
  Grade?: string;
  Echelle?: any;
  Echelon?: any;
  Sexe?: string;
  source_feuille?: string; // Identifiant pour distinguer les deux feuilles
  [key: string]: any;
}

const Dashboard: React.FC = () => {
  const [personnel, setPersonnel] = useState<Agent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'prof' | 'foncionner'>('all');
  const [loading, setLoading] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  /**
   * Charge les données depuis la base de données JSON persistante
   */
  const loadData = async () => {
    setLoading(true);
    const data = await window.api.getPersonnel();
    // On s'assure de récupérer la liste située dans l'objet 'personnel' du JSON
    setPersonnel(data || []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  /**
   * Déclenche l'importation Excel gérée par le processus principal (main.ts)
   */
  const handleImport = async () => {
    const result = await window.api.importExcel();
    if (result.success) {
      alert(`Import réussi : ${result.count} agents chargés depuis les feuilles "prof" et "foncionner".`);
      loadData();
    }
  };

  /**
   * Filtrage combiné par recherche textuelle et par catégorie de personnel
   */
  const filteredData = personnel.filter(agent => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = 
      (agent.Nom || "").toString().toLowerCase().includes(term) ||
      (agent.Prenom || "").toString().toLowerCase().includes(term) ||
      (agent.PPR || "").toString().includes(term);
    
    const matchesType = filterType === 'all' || agent.source_feuille === filterType;
    
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-8 bg-[#F8F9FC] min-h-screen font-sans text-[#1B2B5E]">
      {/* Header Institutionnel */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users size={32} className="text-[#C9A84C]" /> SIRH Faculté Settat
          </h1>
          <p className="text-gray-500 font-medium">Gestion Enseignants-Chercheurs & Administratifs</p>
        </div>
        <button 
          onClick={handleImport} 
          className="bg-[#C9A84C] hover:bg-[#b08d3a] text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all active:scale-95 font-bold"
        >
          <Upload size={20} /> Importer Tout le Classeur
        </button>
      </div>

      {/* Cartes de Statistiques Dynamiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-white">
        <div className="bg-[#1B2B5E] p-6 rounded-2xl shadow-sm border-l-8 border-[#C9A84C] flex justify-between items-center">
          <div>
            <p className="text-blue-200 text-[10px] font-black uppercase tracking-widest">Effectif Global</p>
            <h3 className="text-3xl font-bold">{personnel.length} Agents</h3>
          </div>
          <Database size={32} className="opacity-30" />
        </div>
        
        <button 
          onClick={() => setFilterType('prof')}
          className={`p-6 rounded-2xl shadow-md border-l-8 transition-all text-left group ${filterType === 'prof' ? 'bg-[#C9A84C] border-white' : 'bg-white border-[#1B2B5E] text-[#1B2B5E]'}`}
        >
          <p className={`text-[10px] font-black uppercase tracking-widest ${filterType === 'prof' ? 'text-white' : 'text-gray-400'}`}>Enseignants (Prof)</p>
          <div className="flex items-center gap-3 font-bold text-2xl mt-1">
            <GraduationCap size={24} className={filterType === 'prof' ? 'text-white' : 'text-[#C9A84C]'} />
            {personnel.filter(a => a.source_feuille === 'prof').length}
          </div>
        </button>

        <button 
          onClick={() => setFilterType('foncionner')}
          className={`p-6 rounded-2xl shadow-md border-l-8 transition-all text-left group ${filterType === 'foncionner' ? 'bg-orange-500 border-white' : 'bg-white border-orange-500 text-[#1B2B5E]'}`}
        >
          <p className={`text-[10px] font-black uppercase tracking-widest ${filterType === 'foncionner' ? 'text-white' : 'text-gray-400'}`}>Administratifs (Foncionner)</p>
          <div className="flex items-center gap-3 font-bold text-2xl mt-1">
            <Briefcase size={24} className={filterType === 'foncionner' ? 'text-white' : 'text-orange-500'} />
            {personnel.filter(a => a.source_feuille === 'foncionner').length}
          </div>
        </button>
      </div>

      {/* Barre de Recherche et Filtres */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 bg-white p-4 rounded-2xl shadow-sm flex items-center gap-4 border border-gray-100 focus-within:ring-2 focus-within:ring-[#C9A84C] transition-all">
          <Search className="text-gray-400" size={22} />
          <input 
            type="text" placeholder="Rechercher un agent par Nom ou PPR..." 
            className="flex-1 outline-none text-lg bg-transparent font-medium"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {filterType !== 'all' && (
          <button 
            onClick={() => setFilterType('all')}
            className="bg-gray-100 hover:bg-gray-200 px-8 rounded-2xl font-bold text-[#1B2B5E] text-sm flex items-center gap-2 transition-colors border border-gray-200"
          >
            <Filter size={18} /> Réinitialiser
          </button>
        )}
      </div>

      {/* Tableau du Personnel */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#1B2B5E] text-white">
            <tr>
              <th className="p-5 text-[10px] font-black uppercase tracking-widest">PPR</th>
              <th className="p-5 text-[10px] font-black uppercase tracking-widest">Identité</th>
              <th className="p-5 text-[10px] font-black uppercase tracking-widest">Grade / Échelle</th>
              <th className="p-5 text-[10px] font-black uppercase tracking-widest">Source</th>
              <th className="p-5 text-[10px] font-black uppercase tracking-widest text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="p-20 text-center text-gray-400">Lecture de la base de données...</td></tr>
            ) : filteredData.length > 0 ? filteredData.map((agent, idx) => (
              <tr key={agent.PPR || idx} className="hover:bg-blue-50/50 transition-colors group">
                <td className="p-5 font-mono font-bold text-[#1B2B5E]">{agent.PPR}</td>
                <td className="p-5">
                  <div className="font-bold uppercase tracking-tight text-gray-800">{agent.Nom} {agent.Prenom}</div>
                  <div className="text-[10px] font-bold text-gray-400">Sexe: {agent.Sexe || '---'}</div>
                </td>
                <td className="p-5">
                  <span className="text-xs font-bold text-gray-600">
                    {agent.Grade || (agent.Echelle ? `Échelle ${agent.Echelle}` : '---')}
                  </span>
                </td>
                <td className="p-5">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${
                    agent.source_feuille === 'prof' 
                    ? 'bg-blue-50 text-blue-600 border-blue-100' 
                    : 'bg-orange-50 text-orange-600 border-orange-100'
                  }`}>
                    {agent.source_feuille}
                  </span>
                </td>
                <td className="p-5 text-center">
                  <button 
                    onClick={() => setSelectedAgent(agent)} 
                    className="p-2 bg-gray-50 hover:bg-[#C9A84C] hover:text-white rounded-xl text-[#C9A84C] transition-all shadow-sm"
                  >
                    <FileText size={20} />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="p-20 text-center text-gray-400 italic font-medium">Aucun résultat trouvé pour cette sélection.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Affichage du Modal */}
      {selectedAgent && (
        <AgentModal 
          agent={selectedAgent} 
          onClose={() => setSelectedAgent(null)} 
          onUpdate={(updated: any) => {
            setPersonnel(prev => prev.map(a => a.PPR === updated.PPR ? updated : a));
            setSelectedAgent(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;