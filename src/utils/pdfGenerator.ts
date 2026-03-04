import jsPDF from 'jspdf';
import QRCode from 'qrcode';

// Fonction utilitaire interne pour le PDF
const cleanExcelDate = (val: any) => {
  if (!val) return "---";
  if (typeof val === 'string' && val.includes('/')) return val;
  if (typeof val === 'number') {
    const date = new Date((val - 25569) * 86400 * 1000);
    return date.toLocaleDateString('fr-FR');
  }
  return val.toString();
};

export const generateOfficialAttestation = async (agent: any) => {
  const doc = new jsPDF();
  const dateEdition = new Date().toLocaleDateString('fr-FR');

  // --- En-tête Institutionnel ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("ROYAUME DU MAROC", 105, 15, { align: 'center' });
  doc.text("Université Hassan 1er", 105, 20, { align: 'center' });
  doc.text("Faculté des Sciences Juridiques et Politiques de Settat", 105, 25, { align: 'center' });
  doc.line(20, 30, 190, 30);

  // --- Titre ---
  doc.setFontSize(16);
  doc.text("ATTESTATION DE TRAVAIL", 105, 45, { align: 'center' });
  
  // --- Corps du document (Dates converties ici) ---
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  const startY = 65;
  const step = 9;

  // Mapping des données avec conversion des dates Excel
  doc.text(`Nom : ${agent.Nom || ''}`, 25, startY);
  doc.text(`Prénom : ${agent.Prenom || ''}`, 25, startY + step);
  doc.text(`N° de C.I.N : ${agent.CIN || '---'}`, 25, startY + (step * 2));
  doc.text(`N° de P.P.R : ${agent.PPR || ''}`, 25, startY + (step * 3));
  doc.text(`Grade : ${agent.Grade || ''}`, 25, startY + (step * 4));
  doc.text(`Lieu de Travail : F.S.J.P Settat`, 25, startY + (step * 5));
  
  // Correction de la date d'affectation (44910 -> Date lisible)
  const dateRecrutement = cleanExcelDate(agent['Date De Recrutement']);
  doc.text(`Date d'affectation : ${dateRecrutement}`, 25, startY + (step * 6));

  // --- Texte de clôture ---
  const clotre = "La présente attestation est délivrée à la demande de l’intéressé(e) pour servir et valoir ce que de droit.";
  doc.text(doc.splitTextToSize(clotre, 160), 25, startY + (step * 8));

  // --- Signature ---
  doc.text(`Settat, le : ${dateEdition}`, 140, 160);
  doc.setFont("helvetica", "bold");
  doc.text("Le Doyen", 155, 175);

  // --- QR Code de Sécurité ---
  try {
    const qrData = `VERIF-H1: PPR ${agent.PPR} | ${agent.Nom} | ${dateEdition}`;
    const qrUri = await QRCode.toDataURL(qrData);
    doc.addImage(qrUri, 'PNG', 160, 250, 25, 25);
    doc.setFontSize(7);
    doc.text("Vérification électronique", 160, 278);
  } catch (err) {
    console.error("QR Code error", err);
  }

  doc.save(`Attestation_${agent.PPR}.pdf`);
};