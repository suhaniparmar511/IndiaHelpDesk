export interface AutocorrectChange {
  from: string;
  to: string;
}

export interface AutocorrectResult {
  original: string;
  corrected: string;
  hasCorrection: boolean;
  changes: AutocorrectChange[];
}

// High-confidence, unambiguous corrections for Indian government-service terminology
const SAFE_TYPO_MAP: Record<string, string> = {
  aadhar: "Aadhaar",
  adhar: "Aadhaar",
  adhaar: "Aadhaar",
  aadhaar: "Aadhaar",
  aadharr: "Aadhaar",
  uidai: "UIDAI",
  crad: "card",
  carad: "card",
  cadr: "card",
  aply: "apply",
  aplly: "apply",
  appli: "apply",
  drving: "driving",
  drivng: "driving",
  dirving: "driving",
  drivig: "driving",
  licens: "licence",
  lisence: "licence",
  licenc: "licence",
  licene: "licence",
  incme: "income",
  incom: "income",
  incomr: "income",
  certifcate: "certificate",
  certifcte: "certificate",
  certificat: "certificate",
  certficate: "certificate",
  cetificate: "certificate",
  rashan: "ration",
  rasan: "ration",
  rations: "ration",
  scholership: "scholarship",
  scolarship: "scholarship",
  scholarshp: "scholarship",
  sholarship: "scholarship",
  yojna: "Yojana",
  yojona: "Yojana",
  addres: "address",
  adress: "address",
  adres: "address",
  dowload: "download",
  donload: "download",
  downlod: "download",
  downlaod: "download",
  updte: "update",
  updat: "update",
  updaet: "update",
  pasport: "passport",
  passprt: "passport",
  passprot: "passport",
  votar: "voter",
  votr: "voter",
  penshon: "pension",
  pensin: "pension",
  penson: "pension",
  pan: "PAN",
  epfo: "EPFO",
  pmay: "PMAY",
  nsp: "NSP",
  irctc: "IRCTC",
  kisan: "Kisan",
  samman: "Samman",
  nidhi: "Nidhi",
  eligibilty: "eligibility",
  eligiblity: "eligibility",
  documnt: "document",
  documnts: "documents",
  documet: "document",
  documets: "documents",
  registr: "register",
  registraton: "registration",
  registation: "registration",
};

export function getSmartCorrection(input: string): AutocorrectResult {
  const original = String(input || "");
  if (!original.trim()) {
    return { original, corrected: original, hasCorrection: false, changes: [] };
  }

  const changes: AutocorrectChange[] = [];
  // Preserve exact whitespace and punctuation while replacing only high-confidence ASCII typos
  const corrected = original.replace(/\b([A-Za-z]+)\b/g, (word) => {
    const lower = word.toLowerCase();
    const replacement = SAFE_TYPO_MAP[lower];
    if (!replacement) return word;
    if (replacement === word) return word;

    // Only treat capitalization-only tweaks like "pan" -> "PAN" as a suggestion if exact typo differs
    const isSpellingChange = lower !== replacement.toLowerCase();
    if (isSpellingChange) {
      changes.push({ from: word, to: replacement });
      return replacement;
    }

    // Capitalize well-known acronyms/proper nouns cleanly when part of a larger fix
    return word;
  });

  return {
    original,
    corrected,
    hasCorrection: changes.length > 0,
    changes,
  };
}
