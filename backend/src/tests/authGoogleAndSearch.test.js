const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-ci";
process.env.FRONTEND_URL = "http://localhost:3000";

const env = require("../config/env");
const app = require("../app");
const authService = require("../services/authService");
const {
  connectDatabase,
  disconnectDatabase,
} = require("../config/database");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Category = require("../models/Category");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");

let mongoServer;

describe("Google OAuth & Smart Search Suggestions Tests", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const connected = await connectDatabase(mongoServer.getUri());
    assert.equal(connected, true);

    const adminHash = await bcrypt.hash("AdminPass123!", 10);
    await Admin.create({
      name: "Search Test Admin",
      email: "admin-search@indiahelpdesk.test",
      passwordHash: adminHash,
      status: "active",
    });

    const cat = await Category.create({
      name: {
        en: "Identity & Aadhaar",
        hi: "पहचान और आधार",
        gu: "ઓળખ અને આધાર",
      },
      slug: "identity-aadhaar",
      description: {
        en: "Identity card and Aadhaar services",
        hi: "पहचान पत्र और आधार सेवाएं",
        gu: "ઓળખ કાર્ડ અને આધાર સેવાઓ",
      },
      status: "published",
    });

    await Service.create([
      {
        title: {
          en: "Aadhaar Card Services",
          hi: "आधार कार्ड सेवाएं",
          gu: "આધાર કાર્ડ સેવાઓ",
        },
        slug: "aadhaar-card-services",
        shortDescription: {
          en: "Explore available Aadhaar services and updates.",
          hi: "उपलब्ध आधार सेवाएं और अपडेट देखें।",
          gu: "ઉપલબ્ધ આધાર સેવાઓ અને અપડેટ્સ જુઓ.",
        },
        category: cat._id,
        keywords: ["aadhaar", "uidai", "pvc"],
        featured: true,
        status: "published",
      },
      {
        title: {
          en: "Draft Secret Service",
          hi: "ड्राफ्ट सेवा",
          gu: "ડ્રાફ્ટ સેવા",
        },
        slug: "draft-secret-service",
        shortDescription: { en: "Aadhaar draft internal" },
        category: cat._id,
        keywords: ["aadhaar", "scholarship"],
        status: "draft",
      },
      {
        title: {
          en: "Archived Old Service",
          hi: "संग्रहीत सेवा",
          gu: "આર્કાઇવ કરેલી સેવા",
        },
        slug: "archived-old-service",
        shortDescription: { en: "Aadhaar archived service" },
        category: cat._id,
        keywords: ["aadhaar"],
        status: "archived",
      },
    ]);

    await Scheme.create([
      {
        name: {
          en: "Post Matric Scholarship",
          hi: "पोस्ट मैट्रिक छात्रवृत्ति",
          gu: "પોસ્ટ મેટ્રિક શિષ્યવૃત્તિ",
        },
        slug: "post-matric-scholarship",
        shortDescription: {
          en: "Financial aid for higher secondary and college students.",
          hi: "छात्रों के लिए वित्तीय सहायता।",
          gu: "વિદ્યાર્થીઓ માટે નાણાકીય સહાય.",
        },
        category: cat._id,
        keywords: ["scholarship", "student", "digital gujarat"],
        featured: true,
        status: "published",
      },
      {
        name: {
          en: "Draft Scholarship Scheme",
          hi: "ड्राफ्ट छात्रवृत्ति",
          gu: "ડ્રાફ્ટ શિષ્યવૃત્તિ",
        },
        slug: "draft-scholarship-scheme",
        shortDescription: { en: "Draft scholarship" },
        category: cat._id,
        keywords: ["scholarship"],
        status: "draft",
      },
    ]);
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("1. Search Suggestions returns popular items on empty query, multilingual matches, and excludes draft/archived", async () => {
    // Empty query -> popular published items
    const popularRes = await request(app).get("/api/search/suggestions?lang=en");
    assert.equal(popularRes.status, 200);
    assert.equal(popularRes.body.success, true);
    assert.ok(popularRes.body.data.length >= 2);
    assert.ok(
      popularRes.body.data.every(
        (item) =>
          !item.title.includes("Draft") && !item.title.includes("Archived")
      )
    );

    // 1-char query -> empty array
    const oneCharRes = await request(app).get("/api/search/suggestions?q=a");
    assert.equal(oneCharRes.status, 200);
    assert.deepEqual(oneCharRes.body.data, []);

    // English prefix query "aad"
    const aadRes = await request(app).get(
      "/api/search/suggestions?q=aad&lang=en"
    );
    assert.equal(aadRes.status, 200);
    assert.ok(
      aadRes.body.data.some(
        (item) =>
          item.title === "Aadhaar Card Services" &&
          item.type === "service" &&
          item.url === "/services/aadhaar-card-services"
      )
    );
    assert.ok(
      aadRes.body.data.every(
        (item) =>
          !item.title.includes("Draft") && !item.title.includes("Archived")
      )
    );

    // Scholarship query
    const scholRes = await request(app).get(
      "/api/search/suggestions?q=scholarship&lang=en"
    );
    assert.equal(scholRes.status, 200);
    assert.ok(
      scholRes.body.data.some(
        (item) =>
          item.title === "Post Matric Scholarship" &&
          item.type === "scheme" &&
          item.url === "/schemes/post-matric-scholarship"
      )
    );

    // Hindi query
    const hiRes = await request(app).get(
      `/api/search/suggestions?q=${encodeURIComponent("आधार")}&lang=hi`
    );
    assert.equal(hiRes.status, 200);
    assert.ok(
      hiRes.body.data.some((item) => item.title === "आधार कार्ड सेवाएं")
    );

    // Gujarati query
    const guRes = await request(app).get(
      `/api/search/suggestions?q=${encodeURIComponent("આધાર")}&lang=gu`
    );
    assert.equal(guRes.status, 200);
    assert.ok(
      guRes.body.data.some((item) => item.title === "આધાર કાર્ડ સેવાઓ")
    );

    // Regex special characters sanitization (no 500 error)
    const regexRes = await request(app).get(
      `/api/search/suggestions?q=${encodeURIComponent(".*+?^${}()|[]\\")}`
    );
    assert.equal(regexRes.status, 200);
    assert.deepEqual(regexRes.body.data, []);
  });
});
