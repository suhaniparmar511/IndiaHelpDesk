const crypto = require("node:crypto");
const AiConfig = require("../../models/AiConfig");
const ChatConversation = require("../../models/ChatConversation");
const Feedback = require("../../models/Feedback");
const AppError = require("../../utils/AppError");
const { analyzeQuery } = require("../retrieval/queryAnalyzer");
const { retrieveKnowledge } = require("../retrieval/retriever");
const { generateRagAnswer } = require("../rag/responseGenerator");
const { resolveServiceNavigation } = require("./serviceNavigator");

async function getOrCreateAiConfig() {
  let config = await AiConfig.findOne({ key: "default" });
  if (!config) {
    config = await AiConfig.create({ key: "default" });
  }
  return config;
}

async function handleChat({
  message,
  language,
  conversationId,
  history = [],
  user = null,
}) {
  const config = await getOrCreateAiConfig();
  if (!config.enabled) {
    throw new AppError(
      "IndiaHelpDesk AI assistant is currently disabled by administrator.",
      503
    );
  }

  let effectiveHistory = history;
  let conversationDoc = null;

  // Load saved conversation for authenticated registered users (strict ownership)
  if (user && conversationId) {
    conversationDoc = await ChatConversation.findOne({
      _id: conversationId,
      userId: user._id,
    });
    if (!conversationDoc) {
      throw new AppError("Conversation not found", 404);
    }
    effectiveHistory = conversationDoc.messages || [];
  }

  const analysis = analyzeQuery(message, effectiveHistory, language);
  const retrieved =
    analysis.isInjection || analysis.intent === "greeting"
      ? []
      : await retrieveKnowledge(analysis, {
          limit: config.retrievalLimit || 5,
          confidenceThreshold: config.confidenceThreshold ?? 0.15,
        });

  const [answer, navResult] = await Promise.all([
    generateRagAnswer({
      analysis,
      history: effectiveHistory,
      retrievedItems: retrieved,
      responseLength: config.responseLength || "standard",
    }),
    resolveServiceNavigation({ analysis, retrievedItems: retrieved }),
  ]);

  const now = new Date();
  const userMsg = {
    id: `msg-u-${crypto.randomUUID().slice(0, 8)}`,
    role: "user",
    content: message,
    language: analysis.language,
    timestamp: now,
  };
  const assistantMsg = {
    id: `msg-a-${crypto.randomUUID().slice(0, 8)}`,
    role: "assistant",
    content: answer.content,
    language: analysis.language,
    sources: answer.sources,
    relatedServiceSlugs: answer.relatedServiceSlugs,
    relatedSchemeSlugs: answer.relatedSchemeSlugs,
    timestamp: now,
  };

  // Persist conversation ONLY for authenticated registered users (never force guest login or store guest PII)
  if (user && user.role === "user") {
    if (!conversationDoc) {
      conversationDoc = await ChatConversation.create({
        userId: user._id,
        title: message.slice(0, 80),
        language: analysis.language,
        messages: [userMsg, assistantMsg],
      });
    } else {
      conversationDoc.messages.push(userMsg, assistantMsg);
      conversationDoc.language = analysis.language;
      await conversationDoc.save();
    }
  }

  // Update AI analytics counters asynchronously
  AiConfig.updateOne(
    { key: "default" },
    {
      $inc: {
        totalRequests: 1,
        estimatedTokensUsed: answer.tokensUsed || 0,
      },
    }
  ).catch(() => {});

  return {
    conversationId: conversationDoc ? conversationDoc._id.toString() : null,
    detectedLanguage: analysis.language,
    intent: analysis.intent,
    recognizedQuestion: message,
    matchedService: navResult.matchedService,
    suggestions: navResult.suggestions,
    navigation: navResult.navigation,
    message: assistantMsg,
  };
}

async function listUserConversations(userId) {
  return ChatConversation.find({ userId })
    .select("title language messages updatedAt createdAt")
    .sort({ updatedAt: -1 })
    .limit(30)
    .lean();
}

async function getUserConversation(userId, conversationId) {
  const doc = await ChatConversation.findOne({
    _id: conversationId,
    userId,
  }).lean();
  if (!doc) {
    throw new AppError("Conversation not found", 404);
  }
  return doc;
}

async function deleteUserConversation(userId, conversationId) {
  const doc = await ChatConversation.findOneAndDelete({
    _id: conversationId,
    userId,
  });
  if (!doc) {
    throw new AppError("Conversation not found", 404);
  }
  return { id: doc._id };
}

async function submitAiFeedback({ type, comment, question, answerPreview }) {
  const subjectMap = {
    helpful: "AI Feedback: Helpful Answer",
    not_helpful: "AI Feedback: Not Helpful",
    incorrect_info: "AI Feedback: Incorrect Information",
    broken_link: "AI Feedback: Broken Official Link",
    missing_info: "AI Feedback: Missing Information",
  };

  const doc = await Feedback.create({
    name: "AI Assistant User",
    email: "ai-feedback@indiahelpdesk.in",
    subject: subjectMap[type] || "AI Assistant Feedback",
    message: [
      comment ? `Comment: ${comment}` : "",
      question ? `Question: ${question.slice(0, 400)}` : "",
      answerPreview ? `Answer Preview: ${answerPreview.slice(0, 400)}` : "",
    ]
      .filter(Boolean)
      .join("\n") || "User submitted AI response feedback.",
    source: "ai_assistant",
    aiFeedbackType: type,
    status: "open",
  });

  return doc;
}

module.exports = {
  getOrCreateAiConfig,
  handleChat,
  listUserConversations,
  getUserConversation,
  deleteUserConversation,
  submitAiFeedback,
};
