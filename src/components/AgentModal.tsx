import React, { useState } from 'react';
import { X, Save, FileCheck, User, Heart, MapPin, Briefcase, Calendar, Award } from 'lucide-react';
import { generateOfficialAttestation } from '../utils/pdfGenerator';

const formatExcelDate = (excelDate: any) => {
  if (!excelDate) return "---";
  if (typeof excelDate === 'string' && excelDate.includes('/')) return excelDate;
  if (typeof excelDate === 'number') {
    const date = new Date((excelDate - 25569) * 86400 * 1000);
    return date.toLocaleDateString('fr-FR');
  }
  return excelDate.toString();
};

const AgentModal = ({ agent, onClose, onUpdate }: any) => {
  const [formData, setFormData] = useState({ ...agent });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsSaving(true);
    const result = await window.api.updateAgent(formData);
    if (result.success) {
      onUpdate(formData);
      setIsSaving(false);
      alert("Enregistré !");
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1B2B5E]/60 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-[2.5rem] w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl flex flex-col border border-white/20">
        
        {/* Header Dynamique */}
        <div className="p-8 bg-gradient-to-r from-[#1B2B5E] to-[#2a418a] text-white flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 text-[#C9A84C]">
              <User size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold uppercase">{formData.Nom} {formData.Prenom}</h2>
              <div className="flex gap-2 mt-1">
                <span className="bg-[#C9A84C] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase">PPR: {formData.PPR}</span>
                <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/20 uppercase">{formData.source_feuille}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="bg-white/10 hover:bg-white/20 p-3 rounded-2xl transition-all"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-[#FBFBFE]">
          <form id="agent-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 space-y-6">
              {/* État Civil */}
              <section className="bg-white p-7 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                <h3 className="font-bold flex items-center gap-2 text-lg text-[#1B2B5E] border-b pb-4">
                  <Heart size={20} className="text-[#C9A84C]" /> Identité & État Civil
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Sexe</label>
                    <input className="w-full p-3 bg-gray-50 rounded-xl outline-none font-bold" value={formData.Sexe || '---'} readOnly />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Date de Naissance</label>
                    <input className="w-full p-3 bg-blue-50/50 border border-blue-100 rounded-xl outline-none font-bold text-primary" value={formatExcelDate(formData.Date_naissance)} readOnly />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Lieu de Naissance</label>
                    <input className="w-full p-3 bg-gray-50 rounded-xl outline-none" value={formData.Lieu_naissance || '---'} onChange={(e) => setFormData({...formData, Lieu_naissance: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Situation Famille</label>
                    <input className="w-full p-3 bg-gray-50 rounded-xl outline-none font-bold text-[#C9A84C]" value={formData.Situation_famille || '---'} onChange={(e) => setFormData({...formData, Situation_famille: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Enfants</label>
                    <input type="number" className="w-full p-3 bg-gray-50 rounded-xl outline-none font-bold" value={formData.Nbr_enfants || 0} onChange={(e) => setFormData({...formData, Nbr_enfants: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Nationalité</label>
                    <input className="w-full p-3 bg-gray-50 rounded-xl outline-none uppercase" value={formData.Nationalite || 'MAROCAINE'} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Adresse personnelle</label>
                  <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <MapPin size={18} className="text-[#C9A84C] mt-1" />
                    <textarea className="w-full bg-transparent outline-none text-sm font-medium resize-none" rows={2} value={formData.Adresse || 'Non renseignée'} onChange={(e) => setFormData({...formData, Adresse: e.target.value})} />
                  </div>
                </div>
              </section>

              {/* Diplôme */}
              <section className="bg-white p-7 rounded-[2rem] shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-bold flex items-center gap-2 text-lg text-[#1B2B5E]"><Award size={20} className="text-[#C9A84C]" /> Formation académique</h3>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Diplôme</label>
                  <input className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl font-bold" value={formData.Diplome || formData.DIPLOME_PROMO || '---'} />
                </div>
              </section>
            </div>

            {/* Sidebar Carrière */}
            <div className="bg-[#1B2B5E]/5 p-7 rounded-[2.5rem] border border-[#1B2B5E]/10 space-y-6 flex flex-col">
              <h3 className="font-bold flex items-center gap-2 text-lg text-primary tracking-tight"><Briefcase size={20} className="text-[#C9A84C]" /> Carrière & Grade</h3>
              <div className="space-y-5 flex-1">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">PPR (Matricule)</label>
                  <div className="p-4 bg-white rounded-2xl border border-gray-100 font-black text-[#1B2B5E] shadow-sm tracking-wider">{formData.PPR}</div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Grade / Échelle</label>
                  <div className="p-4 bg-white rounded-2xl border border-gray-100 font-bold text-sm shadow-sm">{formData.Grade || `Échelle ${formData.Echelle}`}</div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Échelon Actuel</label>
                  <input type="number" className="w-full p-4 bg-white border border-gray-100 rounded-2xl text-center font-black text-3xl text-[#C9A84C] shadow-sm" value={formData.Echelon || 1} onChange={(e) => setFormData({...formData, Echelon: e.target.value})} />
                </div>
                <div className="p-4 bg-blue-50/50 rounded-2xl text-[10px] font-bold text-blue-800 flex items-center gap-3 border border-blue-100">
                  <Calendar size={14} /> Affectation: {formatExcelDate(formData['Date De Recrutement'])}
                </div>
              </div>

              <button type="button" onClick={() => generateOfficialAttestation(formData)} className="w-full bg-[#C9A84C] hover:bg-[#b08d3a] text-white p-5 rounded-3xl flex items-center justify-center gap-3 font-bold shadow-xl transition-all active:scale-95 group">
                <FileCheck size={22} className="group-hover:scale-110 transition-transform" /> Attestation de Travail
              </button>
            </div>
          </form>
        </div>

        <div className="p-8 bg-gray-50 border-t flex justify-end gap-4">
          <button onClick={onClose} className="px-8 py-4 rounded-2xl font-bold text-gray-400 hover:text-gray-600 transition-colors">Annuler</button>
          <button type="submit" form="agent-form" disabled={isSaving} className="px-12 py-4 bg-[#1B2B5E] text-white rounded-2xl font-bold shadow-xl flex items-center gap-3 hover:bg-blue-900 transition-all">
            {isSaving ? "Enregistrement..." : <><Save size={20} /> Sauvegarder</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentModal;