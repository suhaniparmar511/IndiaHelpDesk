const { generateWithLlm } = require("./llmProvider");
const { resolveAadhaarDocumentAnswer } = require("./aadhaarDocGuidance");

const LABELS = {
  en: {
    eligibility: "Eligibility",
    benefits: "Benefits",
    documents: "Required Documents",
    steps: "Application Process",
    feesTime: "Fees & Processing Time",
    officialWebsite: "Official Website",
    sources: "Source Information",
    unverifiedNote:
      "Note: This record is currently pending official admin verification. Requirements may change—please confirm the latest details on the official government portal.",
    preliminaryNote:
      "Preliminary Guidance: IndiaHelpDesk is an independent guidance platform and does not issue official approvals.",
    piiWarning:
      "Privacy Notice: Please never share Aadhaar numbers, PAN numbers, OTPs, or bank account numbers in chat.",
    greeting:
      "Hello! I am IndiaHelpDesk AI. Ask me about any Indian government service or scheme—such as PAN Card, Aadhaar Card, Income Certificate, Driving Licence, or Ration Card—and I will guide you to the right service page.",
    offTopic:
      "I am IndiaHelpDesk AI, focused on Indian government services, schemes, eligibility, documents, and official portals. Please ask a question about a government service or scheme.",
    injectionRefusal:
      "I can only answer questions about Indian government services and schemes using published IndiaHelpDesk records.",
    noResults:
      "I could not find verified information in our database matching your request. You may check the official government directories below or try rephrasing with the service/scheme name and state.",
    compareHeader: "Comparison of Retrieved Government Programmes",
    eligibilityFollowUp:
      "To give closer preliminary guidance, please confirm your state (e.g., Gujarat), category/occupation, and whether you meet the listed criteria above.",
  },
  hi: {
    eligibility: "पात्रता",
    benefits: "लाभ",
    documents: "आवश्यक दस्तावेज़",
    steps: "आवेदन प्रक्रिया",
    feesTime: "शुल्क और प्रक्रिया समय",
    officialWebsite: "आधिकारिक वेबसाइट",
    sources: "स्रोत जानकारी",
    unverifiedNote:
      "नोट: यह जानकारी वर्तमान में आधिकारिक व्यवस्थापक सत्यापन के लिए लंबित है। नियम बदल सकते हैं—कृपया आधिकारिक सरकारी पोर्टल पर नवीनतम विवरण अवश्य जांचें।",
    preliminaryNote:
      "प्रारंभिक मार्गदर्शन: IndiaHelpDesk एक स्वतंत्र मार्गदर्शन मंच है और आधिकारिक स्वीकृति जारी नहीं करता।",
    piiWarning:
      "गोपनीयता सूचना: कृपया चैट में कभी भी आधार संख्या, पैन नंबर, ओटीपी या बैंक खाता संख्या साझा न करें।",
    greeting:
      "नमस्ते! मैं IndiaHelpDesk AI हूँ। आप मुझसे किसी भी भारतीय सरकारी सेवा या योजना—जैसे पैन कार्ड, आधार कार्ड, आय प्रमाण पत्र, ड्राइविंग लाइसेंस या राशन कार्ड—के बारे में पूछ सकते हैं।",
    offTopic:
      "मैं IndiaHelpDesk AI हूँ और भारतीय सरकारी सेवाओं, योजनाओं, पात्रता और दस्तावेज़ों से जुड़े प्रश्नों में सहायता करता हूँ। कृपया किसी सरकारी सेवा या योजना के बारे में पूछें।",
    injectionRefusal:
      "मैं केवल प्रकाशित IndiaHelpDesk रिकॉर्ड के आधार पर भारतीय सरकारी सेवाओं और योजनाओं से जुड़े प्रश्नों का उत्तर दे सकता हूँ।",
    noResults:
      "मुझे आपके प्रश्न से मेल खाने वाली सत्यापित जानकारी हमारे डेटाबेस में नहीं मिली। कृपया नीचे दिए गए आधिकारिक सरकारी पोर्टल देखें या सेवा/योजना का नाम स्पष्ट रूप से लिखें।",
    compareHeader: "संबंधित सरकारी योजनाओं की तुलना",
    eligibilityFollowUp:
      "बेहतर प्रारंभिक मार्गदर्शन के लिए कृपया अपना राज्य (जैसे गुजरात) और संबंधित श्रेणी/व्यवसाय बताएँ।",
  },
  gu: {
    eligibility: "પાત્રતા",
    benefits: "લાભો",
    documents: "જરૂરી દસ્તાવેજો",
    steps: "અરજી પ્રક્રિયા",
    feesTime: "ફી અને પ્રક્રિયા સમય",
    officialWebsite: "સત્તાવાર વેબસાઇટ",
    sources: "સ્રોત માહિતી",
    unverifiedNote:
      "નોંધ: આ માહિતી હાલમાં સત્તાવાર એડમિન ચકાસણી માટે બાકી છે. નિયમો બદલાઈ શકે છે—કૃપા કરીને સત્તાવાર સરકારી પોર્ટલ પર અદ્યતન વિગતો ચકાસો.",
    preliminaryNote:
      "પ્રાથમિક માર્ગદર્શન: IndiaHelpDesk એક સ્વતંત્ર માર્ગદર્શન પ્લેટફોર્મ છે અને સત્તાવાર મંજૂરી આપતું નથી.",
    piiWarning:
      "ગોપનીયતા સૂચના: કૃપા કરીને ચેટમાં ક્યારેય આધાર નંબર, PAN નંબર, OTP અથવા બેંક ખાતા નંબર શેર કરશો નહીં.",
    greeting:
      "નમસ્તે! હું IndiaHelpDesk AI છું. તમે મને કોઈપણ ભારતીય સરકારી સેવા કે યોજના—જેમ કે PAN કાર્ડ, આધાર કાર્ડ, આવકનો દાખલો, ડ્રાઇવિંગ લાઇસન્સ અથવા રેશન કાર્ડ—વિશે પૂછી શકો છો.",
    offTopic:
      "હું IndiaHelpDesk AI છું અને ભારતીય સરકારી સેવાઓ, યોજનાઓ, પાત્રતા અને દસ્તાવેજો અંગે મદદ કરું છું. કૃપા કરીને કોઈ સરકારી સેવા કે યોજના વિશે પૂછો.",
    injectionRefusal:
      "હું માત્ર પ્રકાશિત IndiaHelpDesk રેકોર્ડના આધારે ભારતીય સરકારી સેવાઓ અને યોજનાઓ વિશે જ જવાબ આપી શકું છું.",
    noResults:
      "તમારા પ્રશ્ન માટે અમારા ડેટાબેઝમાં ચકાસાયેલ માહિતી મળી શકી નથી. કૃપા કરીને નીચેના સત્તાવાર સરકારી પોર્ટલ તપાસો અથવા સેવા/યોજનાનું નામ સ્પષ્ટ લખો.",
    compareHeader: "સંબંધિત સરકારી યોજનાઓની સરખામણી",
    eligibilityFollowUp:
      "વધુ યોગ્ય પ્રાથમિક માર્ગદર્શન માટે કૃપા કરીને તમારું રાજ્ય (દા.ત. ગુજરાત) અને વર્ગ/વ્યવસાય જણાવો.",
  },
  mr: {
    eligibility: "पात्रता",
    benefits: "फायदे",
    documents: "आवश्यक कागदपत्रे",
    steps: "अर्ज प्रक्रिया",
    feesTime: "शुल्क आणि प्रक्रिया वेळ",
    officialWebsite: "अधिकृत वेबसाइट",
    sources: "स्रोत माहिती",
    unverifiedNote:
      "टीप: ही माहिती सध्या अधिकृत प्रशासकीय पडताळणीसाठी प्रलंबित आहे. कृपया अधिकृत सरकारी पोर्टलवर अद्ययावत तपशील तपासा.",
    preliminaryNote:
      "प्राथमिक मार्गदर्शन: IndiaHelpDesk हे एक स्वतंत्र मार्गदर्शन व्यासपीठ आहे आणि अधिकृत मंजुरी देत नाही.",
    piiWarning:
      "गोपनीयता सूचना: कृपया चॅटमध्ये कधीही आधार क्रमांक, पॅन क्रमांक, ओटीपी किंवा बँक खाते क्रमांक शेअर करू नका.",
    greeting:
      "नमस्कार! मी IndiaHelpDesk AI आहे. तुम्ही मला कोणत्याही भारतीय सरकारी सेवेबद्दल किंवा योजनेबद्दल—जसे की पॅन कार्ड, आधार कार्ड, उत्पन्न दाखला, ड्रायव्हिंग लायसन्स किंवा रेशन कार्ड—विचारू शकता.",
    offTopic:
      "मी IndiaHelpDesk AI आहे आणि भारतीय सरकारी सेवा, योजना, पात्रता आणि कागदपत्रांशी संबंधित प्रश्नांमध्ये मदत करतो.",
    injectionRefusal:
      "मी केवळ प्रकाशित IndiaHelpDesk नोंदींच्या आधारे भारतीय सरकारी सेवा आणि योजनांशी संबंधित प्रश्नांची उत्तरे देऊ शकतो.",
    noResults:
      "तुमच्या प्रश्नाशी जुळणारी पडताळलेली माहिती आमच्या डेटाबेसमध्ये सापडली नाही. कृपया अधिकृत सरकारी पोर्टल पहा किंवा सेवेचे नाव स्पष्ट लिहा.",
    compareHeader: "संबंधित सरकारी योजनांची तुलना",
    eligibilityFollowUp:
      "अधिक अचूक मार्गदर्शनासाठी कृपया तुमचे राज्य आणि संबंधित श्रेणी/व्यवसाय सांगा.",
  },
};

function pickLoc(obj, lang) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[lang] || obj.en || obj.hi || obj.gu || "";
}

function pickLocArr(obj, lang) {
  if (!obj) return [];
  if (Array.isArray(obj)) return obj;
  if (Array.isArray(obj[lang]) && obj[lang].length > 0) return obj[lang];
  return obj.en || obj.hi || obj.gu || [];
}

function buildSourceCitations(retrievedItems) {
  const seen = new Set();
  const citations = [];

  for (const { doc } of retrievedItems) {
    const title = doc.title?.en || doc.slug;
    const sources = doc.officialSources || [];
    for (const s of sources) {
      if (!s.url || seen.has(s.url)) continue;
      seen.add(s.url);
      citations.push({
        label: s.title || s.domain || "Official Portal",
        url: s.url,
        verificationStatus: s.verificationStatus || "unverified",
        lastVerifiedAt: s.lastVerifiedAt
          ? new Date(s.lastVerifiedAt).toISOString().slice(0, 10)
          : "",
        relatedTitle: title,
      });
    }
    const directUrl = doc.structuredPayload?.officialApplicationUrl;
    if (directUrl && !seen.has(directUrl)) {
      seen.add(directUrl);
      citations.push({
        label: doc.structuredPayload?.officialPortalName || title,
        url: directUrl,
        verificationStatus: doc.verificationStatus || "unverified",
        lastVerifiedAt: doc.lastVerifiedAt
          ? new Date(doc.lastVerifiedAt).toISOString().slice(0, 10)
          : "",
        relatedTitle: title,
      });
    }
  }

  return citations;
}

function formatFallbackAnswer(analysis, retrievedItems) {
  const lang = analysis.language || "en";
  const L = LABELS[lang] || LABELS.en;

  if (analysis.intent === "compare_schemes" && retrievedItems.length >= 2) {
    const sections = [`**${L.compareHeader}**\n`];
    for (const { doc } of retrievedItems.slice(0, 3)) {
      const p = doc.structuredPayload || {};
      const title = pickLoc(doc.title, lang);
      const desc = pickLoc(p.shortDescription, lang) || pickLoc(p.description, lang);
      const elig = pickLoc(p.eligibility, lang);
      const ben = pickLoc(p.benefits, lang);
      const url = p.officialApplicationUrl || "";

      sections.push(
        `### ${title} (${doc.state})\n` +
          `${desc}\n` +
          (ben ? `- **${L.benefits}**: ${ben}\n` : "") +
          (elig ? `- **${L.eligibility}**: ${elig}\n` : "") +
          (url ? `- **${L.officialWebsite}**: ${url}\n` : "")
      );
    }
    sections.push(`\n${L.unverifiedNote}\n${L.preliminaryNote}`);
    return sections.join("\n");
  }

  const primary = retrievedItems[0].doc;
  const p = primary.structuredPayload || {};
  const title = pickLoc(primary.title, lang);
  const desc = pickLoc(p.description, lang) || pickLoc(p.shortDescription, lang);
  const elig = pickLoc(p.eligibility, lang);
  const ben = pickLoc(p.benefits, lang);
  const docs = pickLocArr(p.requiredDocuments, lang);
  const steps = pickLocArr(p.applicationSteps, lang);
  const fees = pickLoc(p.fees, lang);
  const procTime = pickLoc(p.processingTime, lang);
  const url = p.officialApplicationUrl || "";

  const lines = [`**${title} – ${primary.state}**`, "", desc];

  if (ben) {
    lines.push("", `**${L.benefits}**`, `- ${ben}`);
  }
  if (elig) {
    lines.push("", `**${L.eligibility}**`, `- ${elig}`);
  }
  if (docs.length > 0) {
    lines.push("", `**${L.documents}**`, ...docs.map((d) => `- ${d}`));
  }
  if (steps.length > 0) {
    lines.push(
      "",
      `**${L.steps}**`,
      ...steps.map((s, idx) => `${idx + 1}. ${s}`)
    );
  }
  if (fees || procTime) {
    lines.push("", `**${L.feesTime}**`);
    if (fees) lines.push(`- ${fees}`);
    if (procTime) lines.push(`- ${procTime}`);
  }
  if (url) {
    lines.push("", `**${L.officialWebsite}**`, `- ${url}`);
  }

  if (retrievedItems.length > 1) {
    const others = retrievedItems
      .slice(1, 4)
      .map(({ doc }) => `- ${pickLoc(doc.title, lang)} (${doc.state})`)
      .join("\n");
    lines.push("", "**Related Options**", others);
  }

  if (analysis.intent === "eligibility_check") {
    lines.push("", L.eligibilityFollowUp);
  }

  lines.push("", L.unverifiedNote, L.preliminaryNote);
  return lines.join("\n");
}

async function generateRagAnswer({
  analysis,
  history = [],
  retrievedItems = [],
  responseLength = "standard",
}) {
  const lang = analysis.language || "en";
  const L = LABELS[lang] || LABELS.en;

  if (analysis.isInjection) {
    return {
      content: L.injectionRefusal,
      sources: [],
      relatedServiceSlugs: [],
      relatedSchemeSlugs: [],
      tokensUsed: 0,
    };
  }

  if (analysis.intent === "greeting") {
    return {
      content: L.greeting,
      sources: [],
      relatedServiceSlugs: [],
      relatedSchemeSlugs: [],
      tokensUsed: 0,
    };
  }

  if (analysis.intent === "off_topic") {
    return {
      content: L.offTopic,
      sources: [],
      relatedServiceSlugs: [],
      relatedSchemeSlugs: [],
      tokensUsed: 0,
    };
  }

  // Handle direct Aadhaar document-alternative / HoF / follow-up questions with verified UIDAI rules
  const aadhaarDocAnswer = resolveAadhaarDocumentAnswer(analysis, history);
  if (aadhaarDocAnswer) {
    return {
      ...aadhaarDocAnswer,
      content: analysis.hasPii
        ? `${L.piiWarning}\n\n${aadhaarDocAnswer.content}`
        : aadhaarDocAnswer.content,
    };
  }

  if (retrievedItems.length === 0) {
    return {
      content: `${L.noResults}\n\n${L.preliminaryNote}`,
      sources: [
        {
          label: "National Portal of India",
          url: "https://www.india.gov.in/",
          verificationStatus: "pending",
          lastVerifiedAt: "",
          relatedTitle: "Official Directory",
        },
        {
          label: "myScheme",
          url: "https://www.myscheme.gov.in/",
          verificationStatus: "pending",
          lastVerifiedAt: "",
          relatedTitle: "Central & State Schemes",
        },
        {
          label: "Digital Gujarat",
          url: "https://www.digitalgujarat.gov.in/",
          verificationStatus: "pending",
          lastVerifiedAt: "",
          relatedTitle: "Gujarat Citizen Portal",
        },
      ],
      relatedServiceSlugs: [],
      relatedSchemeSlugs: [],
      tokensUsed: 0,
    };
  }

  const sources = buildSourceCitations(retrievedItems);
  const relatedServiceSlugs = retrievedItems
    .filter(({ doc }) => doc.contentType === "service")
    .map(({ doc }) => doc.slug);
  const relatedSchemeSlugs = retrievedItems
    .filter(({ doc }) => doc.contentType === "scheme")
    .map(({ doc }) => doc.slug);

  let content = "";
  let tokensUsed = 0;

  const llmResult = await generateWithLlm({
    userMessage: analysis.rawQuery,
    history,
    retrievedItems,
    language: lang,
    responseLength,
  });

  if (llmResult && llmResult.text) {
    content = llmResult.text;
    tokensUsed = llmResult.tokens || 0;
  } else {
    content = formatFallbackAnswer(analysis, retrievedItems);
  }

  if (analysis.hasPii) {
    content = `${L.piiWarning}\n\n${content}`;
  }

  return {
    content,
    sources,
    relatedServiceSlugs,
    relatedSchemeSlugs,
    tokensUsed,
  };
}

module.exports = {
  generateRagAnswer,
};
