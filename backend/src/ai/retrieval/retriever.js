const KnowledgeDocument = require("../../models/KnowledgeDocument");
const { cosineSimilarity, generateEmbedding } = require("../embeddings/provider");

const BOILERPLATE_TERMS = new Set([
  "pradhan", "mantri", "yojana", "mukhyamantri", "pm", "gramin", "shahari",
  "national", "india", "gujarat", "state", "central", "online", "portal",
  "card", "certificate", "application", "process", "status", "download",
  "update", "registration", "પ્રધાનમંત્રી", "યોજના", "પ્રમાણપત્ર", "દાખલો",
  "प्रधानमंत्री", "योजना", "प्रमाण", "पत्र",
]);

function scoreKeywordOverlap(doc, keywords = [], currentKeywords = []) {
  const haystack = (doc.searchableText || "").toLowerCase();
  const titleText = [doc.title?.en, doc.title?.hi, doc.title?.gu]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (currentKeywords.length === 0 && keywords.length === 0) {
    return 0;
  }

  const distinctiveKeywords = currentKeywords.filter(
    (kw) => !BOILERPLATE_TERMS.has(kw)
  );
  let matchedDistinctive = 0;
  let matchedCurrent = 0;
  let titleHits = 0;

  for (const kw of currentKeywords) {
    const inTitle = titleText.includes(kw);
    const inBody = inTitle || haystack.includes(kw);
    if (inTitle) {
      titleHits += 1;
    }
    if (inBody) {
      matchedCurrent += 1;
      if (!BOILERPLATE_TERMS.has(kw)) {
        matchedDistinctive += 1;
      }
    }
  }

  // Prevent false positives when only generic terms like "Pradhan Mantri Yojana" match
  if (distinctiveKeywords.length > 0 && matchedDistinctive === 0) {
    return 0;
  }

  let matchedHistory = 0;
  for (const kw of keywords) {
    if (!currentKeywords.includes(kw) && haystack.includes(kw)) {
      matchedHistory += 1;
    }
  }

  const base =
    currentKeywords.length > 0
      ? matchedCurrent / currentKeywords.length
      : matchedHistory / Math.max(1, keywords.length);
  const titleBoost = Math.min(0.4, titleHits * 0.15);
  const historyBoost = Math.min(0.15, matchedHistory * 0.05);

  return Math.min(1, base * 0.65 + titleBoost + historyBoost);
}

async function retrieveKnowledge(
  analysis,
  { limit = 5, confidenceThreshold = 0.15 } = {}
) {
  if (analysis.intent === "off_topic") {
    return [];
  }

  const filter = {};
  if (analysis.intent === "scheme_discovery" || analysis.intent === "compare_schemes") {
    // Allow both if needed, but prioritize schemes in scoring
  }

  const allDocs = await KnowledgeDocument.find(filter).lean();
  if (allDocs.length === 0) {
    return [];
  }

  // Optional semantic embedding if provider is configured
  let queryEmbedding = null;
  const hasAnyDocEmbeddings = allDocs.some(
    (d) => Array.isArray(d.embedding) && d.embedding.length > 0
  );
  if (hasAnyDocEmbeddings) {
    const emb = await generateEmbedding(analysis.rawQuery);
    if (emb) queryEmbedding = emb.values;
  }

  const scored = allDocs.map((doc) => {
    const kwScore = scoreKeywordOverlap(
      doc,
      analysis.keywords,
      analysis.currentKeywords
    );
    const semScore =
      queryEmbedding && doc.embedding?.length
        ? Math.max(0, cosineSimilarity(queryEmbedding, doc.embedding))
        : 0;

    let score = queryEmbedding ? semScore * 0.55 + kwScore * 0.45 : kwScore;

    const matchesBeneficiary =
      analysis.beneficiaryGroup &&
      (doc.beneficiaryGroup || "")
        .toLowerCase()
        .includes(analysis.beneficiaryGroup.toLowerCase());

    if (matchesBeneficiary && score === 0 && analysis.currentKeywords.length <= 2) {
      score = 0.28;
    }

    // Metadata boosts (only when there is some topical or beneficiary match)
    if (kwScore > 0 || semScore > 0.25 || (matchesBeneficiary && score > 0)) {
      if (analysis.state && doc.state === analysis.state) {
        score += 0.12;
      } else if (analysis.state && doc.state === "All India") {
        score += 0.05;
      }
      if (matchesBeneficiary) {
        score += 0.12;
      }
      if (
        (analysis.intent === "scheme_discovery" ||
          analysis.intent === "compare_schemes") &&
        doc.contentType === "scheme"
      ) {
        score += 0.08;
      }
      if (doc.verificationStatus === "verified") {
        score += 0.06;
      }
    }

    return { doc, score: Math.min(1, score) };
  });

  return scored
    .filter((item) => item.score >= confidenceThreshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = {
  retrieveKnowledge,
};
