const { analyzeQuery } = require("../ai/retrieval/queryAnalyzer");
const { resolveAadhaarDocumentAnswer } = require("../ai/rag/aadhaarDocGuidance");

const cases = [
  {
    name: "Test 1a: Missing voter ID (follow-up)",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "I don't have voter ID",
    lang: "en",
  },
  {
    name: "Test 1b: Other docs (follow-up)",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "What other documents can I use?",
    lang: "en",
  },
  {
    name: "Test 2a: Both passport and voter ID?",
    hist: [],
    q: "For Aadhaar card, are passport and voter ID both required?",
    lang: "en",
  },
  {
    name: "Test 2b: Only passport",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "I only have a passport",
    lang: "en",
  },
  {
    name: "Test 3a: Ration card only",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "I have only a ration card. Can I apply?",
    lang: "en",
  },
  {
    name: "Test 3b: No documents / HoF",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "I don't have any documents. Can I apply through my family?",
    lang: "en",
  },
  {
    name: "Test 4: Hindi missing voter ID",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "Mere paas voter ID nahi hai",
    lang: "hi",
  },
  {
    name: "Test 5: Gujarati missing voter ID",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "મારી પાસે વોટર આઈડી નથી",
    lang: "gu",
  },
  {
    name: "Test 6: Marathi missing voter ID",
    hist: [{ role: "user", content: "I want to apply for Aadhaar" }],
    q: "माझ्याकडे मतदार ओळखपत्र नाही",
    lang: "mr",
  },
];

for (const c of cases) {
  const a = analyzeQuery(c.q, c.hist, c.lang);
  const ans = resolveAadhaarDocumentAnswer(a, c.hist);
  console.log(
    `[${c.name}] activeTopic=${a.activeTopic} lang=${a.language} matched=${Boolean(ans)}`
  );
  if (ans) console.log("  FIRST LINE:", ans.content.split("\n")[0]);
}
