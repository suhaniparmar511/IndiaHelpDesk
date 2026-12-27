const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-ci";
process.env.FRONTEND_URL = "http://localhost:3000";

const app = require("../app");
const {
  connectDatabase,
  disconnectDatabase,
} = require("../config/database");
const { detectLanguage } = require("../ai/retrieval/queryAnalyzer");
const Category = require("../models/Category");
const Service = require("../models/Service");
const { reindexAll } = require("../ai/retrieval/knowledgeSyncService");

let mongoServer;

describe("Multilingual AI Voice Assistant & 22-Language Support Tests", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const connected = await connectDatabase(mongoServer.getUri());
    assert.equal(connected, true);

    const cat = await Category.create({
      name: { en: "Aadhaar & Identity", hi: "आधार", gu: "આધાર" },
      slug: "aadhaar-identity",
      status: "published",
    });

    await Service.create([
      {
        title: {
          en: "Aadhaar Card Download",
          hi: "आधार कार्ड डाउनलोड",
          gu: "આધાર કાર્ડ ડાઉનલોડ",
          mr: "आधार कार्ड डाउनलोड",
        },
        slug: "aadhaar-card-download",
        shortDescription: {
          en: "Download e-Aadhaar online via UIDAI myAadhaar portal.",
        },
        category: cat._id,
        keywords: ["aadhaar", "uidai", "download"],
        status: "published",
        verificationStatus: "verified",
        officialApplicationUrl: "https://myaadhaar.uidai.gov.in/",
      },
      {
        title: {
          en: "New PAN Card Application",
          hi: "नया पैन कार्ड आवेदन",
          gu: "નવું PAN કાર્ડ અરજી",
          mr: "नवीन पॅन कार्ड अर्ज",
        },
        slug: "new-pan-card-application",
        shortDescription: {
          en: "Apply for a new PAN card online via NSDL Protean or UTIITSL.",
        },
        category: cat._id,
        keywords: ["pan", "pancard", "tax"],
        status: "published",
        verificationStatus: "verified",
        officialApplicationUrl: "https://www.onlineservices.nsdl.com/",
      },
      {
        title: {
          en: "Income Certificate",
          hi: "आय प्रमाण पत्र",
          gu: "આવકનો દાખલો",
          mr: "उत्पन्नाचा दाखला",
        },
        slug: "income-certificate",
        shortDescription: {
          en: "Apply for an official Income Certificate online.",
        },
        category: cat._id,
        keywords: ["income", "certificate", "aavak", "dakhlo"],
        status: "published",
        verificationStatus: "verified",
        officialApplicationUrl: "https://www.digitalgujarat.gov.in/",
      },
      {
        title: {
          en: "Driving Licence",
          hi: "ड्राइविंग लाइसेंस",
          gu: "ડ્રાઇવિંગ લાઇસન્સ",
          mr: "ड्रायव्हिंग लायसन्स",
        },
        slug: "driving-licence",
        shortDescription: {
          en: "Apply for a Learner or Permanent Driving Licence on Parivahan.",
        },
        category: cat._id,
        keywords: ["driving", "licence", "license", "parivahan"],
        status: "published",
        verificationStatus: "verified",
        officialApplicationUrl: "https://parivahan.gov.in/",
      },
      {
        title: {
          en: "Ration Card Status",
          hi: "राशन कार्ड स्थिति",
          gu: "રેશન કાર્ડ સ્થિતિ",
          mr: "रेशन कार्ड स्थिती",
        },
        slug: "ration-card-status",
        shortDescription: {
          en: "Check your Ration Card application and entitlement status.",
        },
        category: cat._id,
        keywords: ["ration", "pds", "nfsp"],
        status: "published",
        verificationStatus: "verified",
        officialApplicationUrl: "https://nfsa.gov.in/",
      },
    ]);
    await reindexAll();
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("1. Voice languages endpoint returns the 4 supported Indian languages (en, hi, gu, mr)", async () => {
    const res = await request(app).get("/api/ai/voice/languages");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 4);
    const codes = res.body.data.map((l) => l.code);
    assert.deepEqual(codes, ["en", "hi", "gu", "mr"]);
  });

  it("2. Voice providers & AI status endpoints report Cloudflare Workers AI & browser TTS without exposing API keys", async () => {
    const res = await request(app).get("/api/ai/voice/providers");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.stt.activeProvider, "cloudflare");
    assert.equal(res.body.data.stt.requiresOpenAiBilling, false);
    assert.equal(res.body.data.stt.model, "@cf/openai/whisper-large-v3-turbo");
    assert.equal(res.body.data.tts.activeProvider, "browser");
    assert.equal(res.body.data.tts.requiresOpenAiBilling, false);
    assert.equal(res.body.data.tts.browserFallback, true);

    const statusRes = await request(app).get("/api/ai/status");
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.llm.provider, "cloudflare");
    assert.equal(statusRes.body.data.llm.model, "@cf/zai-org/glm-4.7-flash");
    assert.equal(statusRes.body.data.llm.requiresOpenAiBilling, false);
    assert.ok(typeof statusRes.body.data.quota.dailyNeuronLimit === "number");

    const serialized = JSON.stringify({ p: res.body, s: statusRes.body });
    assert.ok(!serialized.includes("AIza"));
    assert.ok(!serialized.includes("sk-"));
    assert.ok(!serialized.includes("cfat_"));
  });

  it("3. Voice transcribe validates empty audio, unconfigured 503, routes to Cloudflare Whisper Large-v3-Turbo, and handles 429 quota", async () => {
    const env = require("../config/env");
    const origAccountId = env.cloudflareAccountId;
    const origToken = env.cloudflareApiToken;
    const origFetch = global.fetch;

    try {
      // Empty audio -> 400
      const emptyRes = await request(app)
        .post("/api/ai/voice/transcribe")
        .attach("file", Buffer.from("tiny"), {
          filename: "empty.webm",
          contentType: "audio/webm",
        })
        .field("language", "gu");
      assert.equal(emptyRes.status, 400);

      // Unconfigured Cloudflare -> 503 with fallbackToBrowserStt
      env.cloudflareAccountId = "";
      env.cloudflareApiToken = "";
      const fakeAudio = Buffer.alloc(512, 1);
      const unconfiguredRes = await request(app)
        .post("/api/ai/voice/transcribe")
        .attach("file", fakeAudio, {
          filename: "test.webm",
          contentType: "audio/webm",
        })
        .field("language", "gu");
      assert.equal(unconfiguredRes.status, 503);
      assert.equal(unconfiguredRes.body.errors?.fallbackToBrowserStt, true);

      // Cloudflare Whisper Large-v3-Turbo call
      env.cloudflareAccountId = "test-account-id";
      env.cloudflareApiToken = "test-cf-token";
      let capturedUrl = "";
      let capturedLang = "";
      global.fetch = async (url, opts) => {
        capturedUrl = url;
        const body = JSON.parse(opts.body);
        capturedLang = body.language;
        assert.equal(body.task, "transcribe");
        assert.ok(typeof body.audio === "string" && body.audio.length > 0);
        return new Response(
          JSON.stringify({
            success: true,
            result: {
              text:
                capturedLang === "en"
                  ? "How to apply for Aadhaar card"
                  : "મારે આવકનો દાખલો કઢાવવો છે",
              usage: { neurons: 0.8 },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      };

      const guRes = await request(app)
        .post("/api/ai/voice/transcribe")
        .attach("file", fakeAudio, {
          filename: "recording.webm",
          contentType: "audio/webm",
        })
        .field("language", "gu");

      assert.equal(guRes.status, 200);
      assert.ok(
        capturedUrl.endsWith("/ai/run/@cf/openai/whisper-large-v3-turbo")
      );
      assert.equal(capturedLang, "gu");
      assert.equal(guRes.body.success, true);
      assert.equal(guRes.body.text, "મારે આવકનો દાખલો કઢાવવો છે");
      assert.equal(guRes.body.data.provider, "cloudflare");
      assert.equal(
        guRes.body.data.model,
        "@cf/openai/whisper-large-v3-turbo"
      );

      // Whisper silence hallucination ("Thank you." with low logprob / VAD=0) -> 422 rejected
      global.fetch = async () =>
        new Response(
          JSON.stringify({
            success: true,
            result: {
              text: "Thank you.",
              transcription_info: { duration: 2, duration_after_vad: 2 },
              segments: [{ avg_logprob: -0.76, no_speech_prob: 0.6 }],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      const hallucinationRes = await request(app)
        .post("/api/ai/voice/transcribe")
        .attach("file", fakeAudio, {
          filename: "silence.webm",
          contentType: "audio/webm",
        })
        .field("language", "en");
      assert.equal(hallucinationRes.status, 422);
      assert.notEqual(hallucinationRes.body.text, "Thank you.");

      // 429 quota exhausted -> 429 with fallbackToBrowserStt
      global.fetch = async () =>
        new Response(JSON.stringify({ success: false }), { status: 429 });
      const quotaRes = await request(app)
        .post("/api/ai/voice/transcribe")
        .attach("file", fakeAudio, {
          filename: "recording.webm",
          contentType: "audio/webm",
        })
        .field("language", "hi");
      assert.equal(quotaRes.status, 429);
      assert.equal(quotaRes.body.errors?.fallbackToBrowserStt, true);

      // Free browser TTS endpoint
      const speakRes = await request(app)
        .post("/api/ai/voice/speak")
        .send({ text: "नमस्ते", language: "hi", speakingRate: 1.0 });
      assert.equal(speakRes.status, 200);
      assert.equal(speakRes.body.data.provider, "browser");
      assert.equal(speakRes.body.data.fallback, true);
      assert.equal(speakRes.body.data.bcp47, "hi-IN");
    } finally {
      env.cloudflareAccountId = origAccountId;
      env.cloudflareApiToken = origToken;
      global.fetch = origFetch;
    }
  });

  it("4. Multilingual script and mixed-language detection works across EN, HI, GU, MR", () => {
    assert.equal(detectLanguage("મારે આવકનો દાખલો કઢાવવો છે", "en"), "gu");
    assert.equal(detectLanguage("मुझे नया पैन कार्ड बनवाना है", "en"), "hi");
    assert.equal(detectLanguage("मला उत्पन्नाचा दाखला काढायचा आहे", "en"), "mr");
    assert.equal(detectLanguage("mane aavako dakhlo kadhavvo chhe", "en"), "gu");
    assert.equal(detectLanguage("mujhe pan card banwana hai", "en"), "hi");
    assert.equal(detectLanguage("mala dakhla pahije", "en"), "mr");
  });

  it("5. AI chat accepts regional language codes and returns grounded response", async () => {
    const res = await request(app).post("/api/ai/chat").send({
      message: "मला आधार कार्ड डाउनलोड करायचे आहे",
      language: "mr",
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.detectedLanguage, "mr");
    assert.ok(res.body.data.message.content.length > 10);
  });

  it("6. Service intent matching & validated navigation works for PAN, Aadhaar, Income, Driving, Ration, and blocks greetings/nonexistent", async () => {
    const cases = [
      ["How can I apply for a PAN card?", "/services/new-pan-card-application"],
      ["How can I download my Aadhaar card?", "/services/aadhaar-card-download"],
      ["How do I apply for an income certificate?", "/services/income-certificate"],
      ["How can I apply for a driving licence?", "/services/driving-licence"],
      ["How do I check my ration card status?", "/services/ration-card-status"],
    ];

    for (const [question, expectedUrl] of cases) {
      const res = await request(app).post("/api/ai/chat").send({
        message: question,
        language: "en",
      });
      assert.equal(res.status, 200);
      assert.equal(
        res.body.data.navigation?.shouldNavigate,
        true,
        `Expected shouldNavigate=true for "${question}", got ${JSON.stringify(
          res.body.data.navigation
        )}`
      );
      assert.equal(res.body.data.navigation?.url, expectedUrl);
    }

    // Greeting must never redirect
    const greetRes = await request(app).post("/api/ai/chat").send({
      message: "Hello",
      language: "en",
    });
    assert.equal(greetRes.status, 200);
    assert.equal(greetRes.body.data.intent, "greeting");
    assert.equal(greetRes.body.data.navigation?.shouldNavigate, false);
    assert.equal(greetRes.body.data.navigation?.url, null);

    // Nonexistent service must never redirect
    const missingRes = await request(app).post("/api/ai/chat").send({
      message: "How do I apply for a Mars colonization permit?",
      language: "en",
    });
    assert.equal(missingRes.status, 200);
    assert.equal(missingRes.body.data.navigation?.shouldNavigate, false);
    assert.equal(missingRes.body.data.navigation?.url, null);
  });
});
