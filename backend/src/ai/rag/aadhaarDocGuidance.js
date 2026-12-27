const UIDAI_SOURCES = [
  {
    label: "UIDAI – Aadhaar Enrolment",
    url: "https://uidai.gov.in/en/aadhaar-enrolment",
    verificationStatus: "verified",
    lastVerifiedAt: "",
    relatedTitle: "Aadhaar Services",
  },
  {
    label: "UIDAI – Official Supporting Document List (PDF)",
    url: "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf",
    verificationStatus: "verified",
    lastVerifiedAt: "",
    relatedTitle: "Aadhaar Supporting Documents",
  },
];

function classifyAadhaarDocQuestion(query) {
  const lower = String(query || "").toLowerCase();

  const mentionsBoth =
    /\bboth\b/.test(lower) &&
    /(passport|voter)/.test(lower) &&
    /(required|compulsory|mandatory|needed|need)/.test(lower);
  if (mentionsBoth) return "both_required";

  const mentionsNoDocs =
    /(no document|no documents|don'?t have any document|without any document|no proof|koi document nahi|koi dastavej nahi|kagadpatre nahit)/.test(
      lower
    ) || /(family|hof|head of family|parents?|father|mother)/.test(lower) && /(apply|enrol|without|through)/.test(lower);
  if (mentionsNoDocs) return "no_documents_hof";

  const mentionsRationOnly =
    /ration/.test(lower) && /(only|use|can i|enough|accept|sirf|fakta|matra)/.test(lower);
  if (mentionsRationOnly) return "ration_only";

  const mentionsPassportOnly =
    /passport/.test(lower) && /(only|use|can i|enough|accept|sirf|fakta|matra)/.test(lower);
  if (mentionsPassportOnly) return "passport_only";

  const mentionsMissingVoter =
    /(voter|epic|વોટર|मतदार)/.test(lower) &&
    /(don'?t have|dont have|do not have|without|no voter|not have|nahi hai|nathi|nahit|nahi aahe|નથી|नाही|नहीं)/.test(
      lower
    );
  if (mentionsMissingVoter) return "missing_voter_id";

  const mentionsOtherDocs =
    /(other document|other documents|alternative|alternatives|which other|what else|else can i submit|another document)/.test(
      lower
    );
  if (mentionsOtherDocs) return "other_documents";

  return null;
}

const ANSWERS = {
  missing_voter_id: {
    en: [
      "**No, a Voter ID is not compulsory for Aadhaar enrolment.**",
      "",
      "UIDAI accepts multiple supporting documents instead of a Voter ID. Depending on your applicant category (adult resident Indian), you can submit another accepted **Proof of Identity (PoI)** and **Proof of Address (PoA)** document such as:",
      "- **Valid Indian Passport** (can satisfy PoI, PoA, and Date of Birth proof in the applicable adult category).",
      "- **Ration / PDS Photo Card** (check your exact card type against the official UIDAI list).",
      "- Other accepted government-issued PoI/PoA documents listed by UIDAI.",
      "",
      "If you do not have qualifying documents in your own name, **Head of Family (HoF)** enrolment may be available using an eligible family member's Aadhaar and an accepted Proof of Relationship document.",
      "",
      "Would you like to tell me which documents you currently have?",
    ].join("\n"),
    hi: [
      "**नहीं, आधार नामांकन के लिए वोटर आईडी अनिवार्य नहीं है।**",
      "",
      "UIDAI वोटर आईडी के स्थान पर कई अन्य दस्तावेज़ स्वीकार करता है। आप अन्य मान्य **पहचान प्रमाण (PoI)** और **पता प्रमाण (PoA)** का उपयोग कर सकते हैं, जैसे:",
      "- **मान्य भारतीय पासपोर्ट** (वयस्क श्रेणी में PoI, PoA और जन्मतिथि प्रमाण के रूप में उपयोगी)।",
      "- **राशन / PDS फोटो कार्ड** (UIDAI की वर्तमान सूची में कार्ड का प्रकार अवश्य जांचें)।",
      "- UIDAI द्वारा सूचीबद्ध अन्य मान्य सरकारी दस्तावेज़।",
      "",
      "यदि आपके नाम पर कोई दस्तावेज़ नहीं है, तो **हेड ऑफ फैमिली (HoF)** नामांकन विकल्प उपलब्ध हो सकता है।",
      "",
      "क्या आप बता सकते हैं कि आपके पास अभी कौन से दस्तावेज़ उपलब्ध हैं?",
    ].join("\n"),
    gu: [
      "**ના, આધાર નોંધણી માટે વોટર આઈડી ફરજિયાત નથી.**",
      "",
      "UIDAI વોટર આઈડીના બદલે અન્ય ઘણા દસ્તાવેજો સ્વીકારે છે. તમે અન્ય માન્ય **ઓળખના પુરાવા (PoI)** અને **સરનામાના પુરાવા (PoA)** વાપરી શકો છો, જેમ કે:",
      "- **માન્ય ભારતીય પાસપોર્ટ** (પુખ્ત શ્રેણીમાં PoI, PoA અને જન્મ તારીખ પુરાવા માટે ઉપયોગી).",
      "- **રેશન / PDS ફોટો કાર્ડ** (UIDAI ની સત્તાવાર યાદીમાં તમારા કાર્ડનો પ્રકાર તપાસો).",
      "- UIDAI દ્વારા માન્ય અન્ય સરકારી દસ્તાવેજો.",
      "",
      "જો તમારા નામે કોઈ દસ્તાવેજ ન હોય, તો **હેડ ઓફ ફેમિલી (HoF)** નોંધણી વિકલ્પ ઉપલબ્ધ થઈ શકે છે.",
      "",
      "તમારી પાસે હાલમાં કયા દસ્તાવેજો છે તે જણાવશો?",
    ].join("\n"),
    mr: [
      "**नाही, आधार नोंदणीसाठी मतदार ओळखपत्र अनिवार्य नाही.**",
      "",
      "UIDAI मतदार ओळखपत्राऐवजी इतर अनेक कागदपत्रे स्वीकारते. तुम्ही खालीलप्रमाणे इतर मान्य **ओळख पुरावा (PoI)** आणि **पत्ता पुरावा (PoA)** वापरू शकता:",
      "- **वैध भारतीय पासपोर्ट** (प्रौढ श्रेणीसाठी PoI, PoA आणि जन्मतारीख पुरावा म्हणून उपयुक्त).",
      "- **रेशन / PDS फोटो कार्ड** (UIDAI च्या अधिकृत यादीमध्ये कार्डचा प्रकार तपासा).",
      "- UIDAI ने मंजूर केलेली इतर सरकारी कागदपत्रे.",
      "",
      "तुमच्या नावावर कोणतीही कागदपत्रे नसल्यास **कुटुंब प्रमुख (HoF)** नोंदणी पर्याय उपलब्ध असू शकतो.",
      "",
      "तुमच्याकडे सध्या कोणती कागदपत्रे आहेत ते सांगाल का?",
    ].join("\n"),
  },
  both_required: {
    en: [
      "**No, you do not need both a Passport and a Voter ID for Aadhaar enrolment.**",
      "",
      "You only need the applicable UIDAI-accepted proof documents for your category:",
      "- A **valid Indian Passport** can satisfy Proof of Identity (PoI), Proof of Address (PoA), and Date of Birth (DoB) proof in the applicable adult category.",
      "- An **eligible Voter ID / e-Voter ID** can satisfy PoI and PoA where permitted by the current UIDAI list.",
      "- You may also combine other UIDAI-accepted documents if you do not have either.",
      "",
      "Please verify your exact document combination against the official UIDAI Supporting Document List below before visiting an enrolment centre.",
    ].join("\n"),
    hi: [
      "**नहीं, आधार नामांकन के लिए पासपोर्ट और वोटर आईडी दोनों अनिवार्य नहीं हैं।**",
      "",
      "- **मान्य भारतीय पासपोर्ट** वयस्क श्रेणी में PoI, PoA और जन्मतिथि प्रमाण तीनों के लिए मान्य हो सकता है।",
      "- **वोटर आईडी / e-Voter ID** UIDAI की सूची के अनुसार PoI और PoA के लिए उपयोग किया जा सकता है।",
      "",
      "नामांकन केंद्र जाने से पहले कृपया नीचे दी गई आधिकारिक UIDAI दस्तावेज़ सूची जांच लें।",
    ].join("\n"),
    gu: [
      "**ના, આધાર નોંધણી માટે પાસપોર્ટ અને વોટર આઈડી બંને ફરજિયાત નથી.**",
      "",
      "- **માન્ય ભારતીય પાસપોર્ટ** પુખ્ત શ્રેણીમાં PoI, PoA અને જન્મ તારીખ પુરાવા માટે માન્ય હોઈ શકે છે.",
      "- **વોટર આઈડી / e-Voter ID** UIDAI યાદી મુજબ PoI અને PoA માટે વાપરી શકાય છે.",
      "",
      "નોંધણી કેન્દ્ર પર જતા પહેલા નીચે આપેલી UIDAI ની સત્તાવાર દસ્તાવેજ યાદી તપાસો.",
    ].join("\n"),
    mr: [
      "**नाही, आधार नोंदणीसाठी पासपोर्ट आणि मतदार ओळखपत्र दोन्ही आवश्यक नाहीत.**",
      "",
      "- **वैध भारतीय पासपोर्ट** प्रौढ श्रेणीत PoI, PoA आणि जन्मतारीख पुरावा म्हणून वापरला जाऊ शकतो.",
      "- **मतदार ओळखपत्र / e-Voter ID** UIDAI यादीनुसार PoI आणि PoA साठी वापरता येते.",
      "",
      "नोंदणी केंद्रावर जाण्यापूर्वी कृपया खालील अधिकृत UIDAI यादी तपासा.",
    ].join("\n"),
  },
  passport_only: {
    en: [
      "**Yes, a valid Indian Passport can be sufficient on its own for an eligible adult resident Indian.**",
      "",
      "Under the official UIDAI supporting document list, a valid Indian Passport is accepted for:",
      "- **Proof of Identity (PoI)**",
      "- **Proof of Address (PoA)**",
      "- **Proof of Date of Birth (DoB)**",
      "",
      "Make sure your passport is valid (unexpired) and contains your current residential address. Always confirm any latest rule updates on the official UIDAI portal before visiting an enrolment centre.",
    ].join("\n"),
  },
  ration_only: {
    en: [
      "**A Ration / PDS photo card may be accepted, depending on the exact card type and your enrolment category.**",
      "",
      "Check these details against the current official UIDAI Supporting Document List:",
      "- Confirm whether your state's **Ration/PDS photo card** satisfies Proof of Identity (PoI) and/or Proof of Address (PoA) for your category.",
      "- You may still need a separate **Proof of Date of Birth (DoB)** document if required.",
      "- If your ration card does not list your name independently or does not meet a proof category, **Head of Family (HoF)** enrolment may be an option.",
      "",
      "Because acceptance depends on the exact card format, please verify it in the official UIDAI document list below.",
    ].join("\n"),
  },
  no_documents_hof: {
    en: [
      "**If you do not have qualifying documents in your own name, you may be able to apply under the Head of Family (HoF) enrolment route.**",
      "",
      "Under UIDAI rules (subject to verification at the enrolment centre):",
      "- An eligible **Head of Family** (such as a parent, spouse, or guardian who already holds a valid Aadhaar) can support the enrolment.",
      "- You will generally need an accepted **Proof of Relationship (PoR)** document showing your relationship with the HoF (for example, a Birth Certificate, Ration Card, or Marriage Certificate as permitted by UIDAI).",
      "- Eligibility rules differ for **children, adults, NRIs, and foreign nationals**, so confirm the exact requirement in the official UIDAI list below.",
      "",
      "Is this enrolment for an adult or a child?",
    ].join("\n"),
  },
  other_documents: {
    en: [
      "**You can use other UIDAI-accepted Proof of Identity (PoI) and Proof of Address (PoA) documents instead of a Voter ID or Passport.**",
      "",
      "Commonly accepted examples (verify exact eligibility on the current UIDAI list):",
      "- **Valid Indian Passport** (PoI, PoA, and DoB for eligible adults)",
      "- **Voter ID / eligible e-Voter ID** (PoI and PoA where permitted)",
      "- **Ration / PDS Photo Card** (depending on card type)",
      "- **Head of Family (HoF)** route with an accepted Proof of Relationship document if you lack documents in your own name.",
      "",
      "Would you like to tell me which documents you currently have?",
    ].join("\n"),
  },
};

function resolveAadhaarDocumentAnswer(analysis, history = []) {
  const query = String(analysis.rawQuery || "");
  const lower = query.toLowerCase();
  const isAadhaarContext =
    /aadha+r|uidai|आधार|આધાર/.test(lower) ||
    analysis.activeTopic === "aadhaar" ||
    (history || []).some(
      (m) => m && /aadha+r|uidai|आधार|આધાર/i.test(String(m.content || ""))
    );

  if (!isAadhaarContext) return null;

  const docIntent = classifyAadhaarDocQuestion(query);
  if (!docIntent) return null;

  const lang = analysis.language || "en";
  const text = ANSWERS[docIntent]?.[lang] || ANSWERS[docIntent]?.en;
  if (!text) return null;

  return {
    content: text,
    sources: UIDAI_SOURCES,
    relatedServiceSlugs: [
      "aadhaar-services",
      "aadhaar-card-download",
      "aadhaar-address-update",
    ],
    relatedSchemeSlugs: [],
    tokensUsed: 0,
  };
}

module.exports = {
  resolveAadhaarDocumentAnswer,
};
