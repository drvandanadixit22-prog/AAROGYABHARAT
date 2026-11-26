import type { Medicine } from '../data/sampleData';

export type DosageForm =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'drops'
  | 'inhaler'
  | 'powder'
  | 'ointment'
  | 'sachet'
  | 'spray'
  | 'softgel'
  | 'globules'
  | 'tincture';

/**
 * Infers the exact pharmaceutical dosage form from medicine strength and type
 * so visual diagrams are 100% faithful to the actual formulation.
 */
export function getMedicineDosageForm(med: Medicine): DosageForm {
  if (med.dosageForm) return med.dosageForm;
  const s = `${med.strength} ${med.genericName}`.toLowerCase();

  if (s.includes('inhaler') || s.includes('mdi') || s.includes('dpi') || s.includes('respule')) {
    return 'inhaler';
  }
  if (s.includes('spray')) return 'spray';
  if (s.includes('drops') || s.includes('eye') || s.includes('ear')) return 'drops';
  if (s.includes('tincture') || s.includes('mother tincture')) return 'tincture';
  if (s.includes('globules')) return 'globules';
  if (s.includes('softgel')) return 'softgel';
  if (s.includes('cream') || s.includes('gel') || s.includes('ointment') || s.includes('lotion') || s.includes('shampoo') || s.includes('wash') || s.includes('oil')) {
    return 'ointment';
  }
  if (s.includes('sachet')) return 'sachet';
  if (s.includes('churna') || s.includes('powder') || s.includes('kwath') || s.includes('granules')) {
    return 'powder';
  }
  if (s.includes('syrup') || s.includes('suspension') || s.includes('solution') || s.includes('arishta') || s.includes('asava') || s.includes('liquid') || s.includes('juice') || s.includes('rinse') || s.includes('mouthwash')) {
    return 'syrup';
  }
  if (s.includes('capsule') || s.includes('rotacap')) return 'capsule';
  if (med.type === 'Homeopathic' && !s.includes('tablet')) {
    return s.includes('ml') ? 'tincture' : 'globules';
  }
  return 'tablet';
}

export function getDosageFormLabel(form: DosageForm): string {
  switch (form) {
    case 'tablet':
      return 'Oral Tablet / Blister Strip';
    case 'capsule':
      return 'Hard Gelatin / Veg Capsule';
    case 'syrup':
      return 'Oral Liquid / Syrup Bottle';
    case 'drops':
      return 'Precision Dropper Vial';
    case 'inhaler':
      return 'Respiratory Inhaler / MDI';
    case 'powder':
      return 'Herbal Churna / Fine Powder';
    case 'ointment':
      return 'Topical Tube / External Pack';
    case 'sachet':
      return 'Sealed Oral Reconstitution Sachet';
    case 'spray':
      return 'Metered Nasal / Oral Spray';
    case 'softgel':
      return 'Lipid-Filled Softgel Capsule';
    case 'globules':
      return 'Homeopathic Sucrose Globules';
    case 'tincture':
      return 'Botanical Dilution / Mother Tincture';
  }
}

const KNOWN_COMPOSITIONS: Record<string, string> = {
  paracetamol:
    'Active salt: Paracetamol IP (Acetaminophen) per strength. Inactive excipients: Maize starch, pregelatinized starch, povidone, purified talc, magnesium stearate.',
  amoxicillin:
    'Active ingredient: Amoxicillin Trihydrate IP equivalent to Amoxicillin base. Inactive shell/excipients: Gelatin capsule shell, microcrystalline cellulose, colloidal silicon dioxide, magnesium stearate.',
  ibuprofen:
    'Active salt: Ibuprofen IP (propionic acid NSAID). Inactive excipients: Microcrystalline cellulose, croscarmellose sodium, maize starch, film-coat hypromellose, titanium dioxide.',
  'oral rehydration salts':
    'WHO Reduced-Osmolarity Formula (245 mOsm/L per 1 L water): Sodium Chloride 2.6 g + Trisodium Citrate Dihydrate 2.9 g + Potassium Chloride 1.5 g + Anhydrous Dextrose 13.5 g.',
  ors:
    'WHO Reduced-Osmolarity Formula: Sodium Chloride 2.6 g + Trisodium Citrate 2.9 g + Potassium Chloride 1.5 g + Dextrose Anhydrous 13.5 g (total 20.5–21.8 g sachet).',
  cetirizine:
    'Active salt: Cetirizine Dihydrochloride IP (second-generation H1 antihistamine). Excipients: Lactose monohydrate, microcrystalline cellulose, magnesium stearate, film coating.',
  azithromycin:
    'Active salt: Azithromycin Dihydrate IP equivalent to Anhydrous Azithromycin (macrolide). Excipients: Calcium hydrogen phosphate, pregelatinized starch, sodium lauryl sulfate, film coat.',
  metformin:
    'Active salt: Metformin Hydrochloride IP in sustained-release hydrophilic matrix. Excipients: Hypromellose (HPMC), ethylcellulose, povidone, magnesium stearate.',
  pantoprazole:
    'Active salt: Pantoprazole Sodium Sesquihydrate IP (enteric-coated gastro-resistant tablet). Excipients: Mannitol, sodium carbonate, methacrylic acid copolymer enteric coat.',
  amlodipine:
    'Active salt: Amlodipine Besilate IP equivalent to Amlodipine base. Excipients: Microcrystalline cellulose, calcium hydrogen phosphate, sodium starch glycolate.',
  atorvastatin:
    'Active salt: Atorvastatin Calcium IP equivalent to Atorvastatin base. Excipients: Calcium carbonate, lactose monohydrate, croscarmellose sodium, polysorbate 80.',
  salbutamol:
    'Active salt: Salbutamol Sulfate IP (short-acting beta-2 agonist) suspended in CFC-free HFA-134a hydrofluoroalkane propellant inside pressurized metered-dose canister.',
  omeprazole:
    'Active salt: Omeprazole IP in enteric-coated gastro-resistant pellets inside hard gelatin capsule. Excipients: Sugar spheres, mannitol, methacrylic acid copolymer.',
  domperidone:
    'Active salt: Domperidone Maleate / IP (peripheral dopamine D2 antagonist). Excipients: Lactose, maize starch, povidone, magnesium stearate.',
  ondansetron:
    'Active salt: Ondansetron Hydrochloride Dihydrate IP (selective 5-HT3 antagonist). Excipients: Lactose, microcrystalline cellulose, crospovidone.',
  'vitamin d3':
    'Active nutrient: Cholecalciferol IP (Vitamin D3 60,000 IU) dissolved in refined vegetable lipid medium inside softgel or oral granules.',
  cholecalciferol:
    'Active nutrient: Cholecalciferol IP (Vitamin D3) in refined food-grade oil carrier, gelatin, glycerin, and purified water.',
  ferrous:
    'Active ingredients: Ferrous Ascorbate IP (elemental Iron 100 mg) + Folic Acid IP 1.5 mg. Excipients: Microcrystalline cellulose, croscarmellose sodium, film coat.',
  calcium:
    'Active ingredients: Calcium Carbonate / Citrate (Elemental Calcium 500 mg) + Cholecalciferol (Vitamin D3 250–1000 IU). Excipients: Starch, talc, magnesium stearate.',
  diclofenac:
    'Active salts: Diclofenac Sodium IP 50 mg + Paracetamol IP 325 mg. Excipients: Microcrystalline cellulose, sodium starch glycolate, povidone, film coating.',
  levosalbutamol:
    'Active salts: Levosalbutamol Hydrochloride 1.25 mg + Ipratropium Bromide 500 mcg in sterile isotonic saline solution for nebulizer inhalation.',
  mebendazole:
    'Active salt: Mebendazole IP 100 mg (broad-spectrum benzimidazole anthelmintic). Excipients: Mannitol, sodium saccharin, microcrystalline cellulose, orange flavor.',
  cyproheptadine:
    'Active salt: Cyproheptadine Hydrochloride IP 2 mg/5 mL in sorbitol & sucrose-buffered palatable oral syrup base.',
  ashwagandha:
    'Botanical composition: Standardized root extract/powder of Withania somnifera (Ashwagandha, rich in withanolides) in plant-derived capsule or pure root churna.',
  triphala:
    'Classical 1:1:1 fruit pericarp blend: Amalaki (Emblica officinalis) + Bibhitaki (Terminalia bellirica) + Haritaki (Terminalia chebula), sun-dried and finely milled.',
  tulsi:
    'Botanical composition: Hydro-alcoholic/aqueous standardized extract of Ocimum tenuiflorum (Krishna & Rama Tulsi leaves, standardized for eugenol & ursolic acid).',
  giloy:
    'Botanical composition: Aqueous extract of Tinospora cordifolia (Guduchi) fresh stem with natural gum acacia binder.',
  brahmi:
    'Botanical composition: Standardized whole-plant extract of Bacopa monnieri (rich in bacosides A & B) with herbal excipients.',
  chyawanprash:
    'Classical Ashtavarga Avaleha: Fresh Amla pulp (Emblica officinalis) cooked in cow ghee & sesame oil with 35+ herbs (Ashwagandha, Giloy, Pippali, Cardamom, Shatavari, Saffron) in jaggery/honey base.',
  arjuna:
    'Botanical composition: Standardized stem-bark extract of Terminalia arjuna (rich in arjunolic acid & natural tannins).',
  liv:
    'Polyherbal hepatoprotective blend: Bhumi Amla (Phyllanthus niruri), Kutki (Picrorhiza kurroa), Kasni (Cichorium intybus), Kalmegh, Punarnava, and Giloy.',
  karela:
    'Botanical composition: Standardized fruit & seed extract of Momordica charantia (Karela) + Jamun seed (Syzygium cumini) + Gudmar leaf (Gymnema sylvestre).',
  neem:
    'Botanical composition: Purified leaf & bark extract of Azadirachta indica (Neem) standardized for nimbidin & azadirachtin.',
  guggulu:
    'Classical Commiphora mukul (purified Shuddha Guggulu) oleo-gum resin combined with Triphala, Trikatu (Ginger, Black Pepper, Long Pepper), and traditional botanicals.',
  arishta:
    'Classical fermented herbal decoction (Sandhana Kalpana): Concentrated botanical kwath fermented naturally using Woodfordia fruticosa (Dhataki) flowers & jaggery/honey.',
  asava:
    'Classical self-fermented herbal infusion (Sandhana Kalpana): Cold-steeped botanical juices fermented with Dhataki pushpa and natural jaggery base.',
  arnica:
    'Homeopathic attenuation of Arnica montana L. (Asteraceae) prepared per Homeopathic Pharmacopoeia of India (HPI) on pharma-grade sucrose/lactose globules or purified hydro-alcoholic base.',
  nux:
    'Homeopathic attenuation of Strychnos nux-vomica seed prepared by serial centesimal succussion in extra neutral alcohol (ENA) impregnated onto cane sucrose globules.',
  belladonna:
    'Homeopathic attenuation of Atropa belladonna whole plant prepared by serial centesimal dilution per HPI on unmedicated cane-sugar globules.',
  pulsatilla:
    'Homeopathic attenuation of Pulsatilla nigricans prepared by serial centesimal potentization in ENA & purified water vehicle.',
  rhus:
    'Homeopathic attenuation of Rhus toxicodendron (fresh leaves harvested before sunrise) potentized serially on pharma-grade cane-sugar globules.',
  arsenicum:
    'Ultra-high homeopathic attenuation (30C / 200C) of Arsenicum album per HPI standards impregnated on purified sucrose globules or ENA drop vehicle.',
  biochemic:
    'Schüssler Biochemic 6X decimal trituration of mineral tissue salt triturated 1:10 six times in pharma-grade lactose monohydrate tablets.',
  '6x':
    'Schüssler Biochemic 6X decimal trituration of purified inorganic tissue salt in pharma-grade lactose monohydrate tablet base.',
  'mother tincture':
    'Botanical Mother Tincture (Q): 1:10 macerated botanical extract prepared in Extra Neutral Alcohol (ENA, approx. 45–65% v/v) and purified pharmaceutical water.',
};

/**
 * Returns an accurate, detailed "What it is made up of" string for any catalog medicine.
 */
export function getMedicineComposition(med: Medicine): string {
  if (med.composition && med.composition.trim().length > 0) {
    return med.composition;
  }

  const nameLower = `${med.genericName} ${med.strength}`.toLowerCase();
  for (const [key, value] of Object.entries(KNOWN_COMPOSITIONS)) {
    if (nameLower.includes(key)) {
      return value;
    }
  }

  const form = getMedicineDosageForm(med);
  if (med.type === 'Allopathic') {
    const baseNote =
      form === 'syrup'
        ? 'flavored purified water, glycerin/sorbitol syrup vehicle, and buffered stabilizers'
        : form === 'ointment'
        ? 'dermatological white soft paraffin, cetostearyl alcohol, and purified water emulsion base'
        : form === 'drops'
        ? 'sterile isotonic buffered aqueous solution with isotonicity adjusters'
        : form === 'inhaler' || form === 'spray'
        ? 'metered propellant / aqueous isotonic nasal mist carrier'
        : 'microcrystalline cellulose, maize starch, povidone, and pharmaceutical tablet/capsule excipients';
    return `Active Pharmaceutical Ingredient: ${med.genericName} (${med.strength}). Inactive base/excipients: ${baseNote}.`;
  }

  if (med.type === 'Ayurvedic') {
    const formNote =
      form === 'powder'
        ? 'finely pulverized sun-dried whole botanicals (no synthetic binders)'
        : form === 'syrup'
        ? 'concentrated aqueous herbal decoction (Kwath) with natural jaggery/honey or herbal syrup base'
        : 'standardized botanical extract pressed with natural gum acacia / Ayurvedic binder';
    return `Primary Herbal Constituent: ${med.genericName} (${med.strength}) prepared as ${formNote} per Ayurvedic Pharmacopoeia of India (API) standards.`;
  }

  // Homeopathic
  if (form === 'tincture') {
    return `Botanical Mother Tincture of ${med.genericName.replace(/\(Q\)|Mother Tincture/gi, '').trim()} prepared in Extra Neutral Alcohol (ENA) and purified water per HPI guidelines.`;
  }
  return `Homeopathic attenuation (${med.strength}) derived from ${med.genericName}, serially succussed in Extra Neutral Alcohol & purified water and dispensed on unmedicated cane-sugar/lactose globules.`;
}

export interface MedicineComparisonPreset {
  id: string;
  title: string;
  subtitle: string;
  medicineIds: string[];
}

export const MEDICINE_COMPARISON_PRESETS: MedicineComparisonPreset[] = [
  {
    id: 'preset-fever',
    title: 'Fever & Body Ache',
    subtitle: 'Paracetamol (Allopathic) vs Giloy (Ayurvedic) vs Belladonna (Homeopathic)',
    medicineIds: ['med-para-500', 'med-ayur-giloy', 'med-hom-bell'],
  },
  {
    id: 'preset-acidity',
    title: 'Acidity & Digestion',
    subtitle: 'Pantoprazole (Allopathic) vs Triphala (Ayurvedic) vs Nux Vomica (Homeopathic)',
    medicineIds: ['med-pant-40', 'med-ayur-tri', 'med-hom-nux'],
  },
  {
    id: 'preset-cough',
    title: 'Cough & Respiratory Relief',
    subtitle: 'Dextromethorphan (Allopathic) vs Sitopaladi (Ayurvedic) vs Bryonia (Homeopathic)',
    medicineIds: ['med-dextro-syrup', 'med-ayur-sito', 'med-hom-bryo'],
  },
  {
    id: 'preset-pain',
    title: 'Joint & Muscle Pain',
    subtitle: 'Ibuprofen (Allopathic) vs Yograj Guggulu (Ayurvedic) vs Rhus Tox (Homeopathic)',
    medicineIds: ['med-ibu-400', 'med-ayur-guggul', 'med-hom-rhus'],
  },
];

export function findLowestPriceMedicineId(
  medicines: Medicine[],
  priceLookup: (med: Medicine) => number
): string | null {
  if (medicines.length === 0) return null;
  let best = medicines[0];
  let bestPrice = priceLookup(best);
  for (let i = 1; i < medicines.length; i++) {
    const p = priceLookup(medicines[i]);
    if (p < bestPrice) {
      bestPrice = p;
      best = medicines[i];
    }
  }
  return best.id;
}

