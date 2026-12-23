const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-ci";
process.env.FRONTEND_URL = "http://localhost:3000";

const app = require("../app");
const {
  connectDatabase,
  disconnectDatabase,
} = require("../config/database");
const Admin = require("../models/Admin");
const Category = require("../models/Category");
const Service = require("../models/Service");
const Geography = require("../models/Geography");
const INDIA_GEOGRAPHY = require("../data/indiaGeography");

let mongoServer;
let adminToken;
let catId;

describe("All-India Directory, Geography & Bulk Import Tests", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const connected = await connectDatabase(mongoServer.getUri());
    assert.equal(connected, true);

    const hash = await bcrypt.hash("AdminPass123!", 10);
    await Admin.create({
      name: "Directory Admin",
      email: "dir-admin@indiahelpdesk.test",
      passwordHash: hash,
      status: "active",
    });

    const loginRes = await request(app)
      .post("/api/auth/admin/login")
      .send({ email: "dir-admin@indiahelpdesk.test", password: "AdminPass123!" });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.body.data.token;

    await Geography.insertMany(INDIA_GEOGRAPHY);

    const cat = await Category.create({
      name: { en: "Aadhaar & Identity", hi: "आधार", gu: "આધાર" },
      slug: "aadhaar-identity",
      icon: "Fingerprint",
      displayOrder: 1,
      status: "published",
      isActive: true,
    });
    catId = cat._id;

    await Service.create([
      {
        title: { en: "Central Aadhaar Service" },
        slug: "central-aadhaar-service",
        category: catId,
        subcategory: "aadhaar-enrolment-download",
        governmentLevel: "central",
        state: "All India",
        status: "published",
        verificationStatus: "verified",
      },
      {
        title: { en: "Gujarat District Certificate" },
        slug: "gujarat-district-certificate",
        category: catId,
        subcategory: "aadhaar-updates",
        governmentLevel: "district",
        state: "Gujarat",
        district: "Ahmedabad",
        status: "published",
        verificationStatus: "verified",
      },
      {
        title: { en: "Hidden Draft Service" },
        slug: "hidden-draft-service",
        category: catId,
        governmentLevel: "central",
        state: "All India",
        status: "draft",
        verificationStatus: "unverified",
      },
    ]);
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("1. Geography API returns all 28 States and 8 Union Territories", async () => {
    const res = await request(app).get("/api/geography");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 36);
    const states = res.body.data.filter((r) => r.type === "state");
    const uts = res.body.data.filter((r) => r.type === "ut");
    assert.equal(states.length, 28);
    assert.equal(uts.length, 8);
  });

  it("2. Public categories return real published serviceCount (excluding drafts)", async () => {
    const res = await request(app).get("/api/categories?lang=en");
    assert.equal(res.status, 200);
    const cat = res.body.data.find((c) => c.slug === "aadhaar-identity");
    assert.ok(cat);
    assert.equal(cat.serviceCount, 2);
  });

  it("3. Services filter cleanly by governmentLevel, state, district, and subcategory", async () => {
    const distRes = await request(app).get(
      "/api/services?governmentLevel=district&state=Gujarat&district=Ahmedabad"
    );
    assert.equal(distRes.status, 200);
    assert.equal(distRes.body.data.length, 1);
    assert.equal(distRes.body.data[0].slug, "gujarat-district-certificate");

    const includeCentralRes = await request(app).get(
      "/api/services?state=Gujarat&includeCentral=true"
    );
    assert.equal(includeCentralRes.status, 200);
    assert.equal(includeCentralRes.body.data.length, 2);
  });

  it("4. Admin Bulk Import validates dryRun preview and saves imported services strictly as draft & unverified", async () => {
    const dryRunRes = await request(app)
      .post("/api/admin/services/bulk-import")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        dryRun: true,
        items: [
          {
            title: { en: "Bulk Valid Service" },
            slug: "bulk-valid-service",
            categorySlug: "aadhaar-identity",
            governmentLevel: "central",
            state: "All India",
            officialApplicationUrl: "https://myaadhaar.uidai.gov.in/",
          },
          {
            title: { en: "Bulk Bad Category" },
            slug: "bulk-bad-category",
            categorySlug: "non-existent-cat",
          },
        ],
      });
    assert.equal(dryRunRes.status, 200);
    assert.equal(dryRunRes.body.data.validCount, 1);
    assert.equal(dryRunRes.body.data.errorCount, 1);

    const importRes = await request(app)
      .post("/api/admin/services/bulk-import")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        dryRun: false,
        items: [
          {
            title: { en: "Bulk Valid Service" },
            slug: "bulk-valid-service",
            categorySlug: "aadhaar-identity",
            governmentLevel: "central",
            state: "All India",
            status: "published", // Must be ignored and forced to draft
            officialApplicationUrl: "https://myaadhaar.uidai.gov.in/",
          },
        ],
      });
    assert.equal(importRes.status, 201);
    assert.equal(importRes.body.data.createdCount, 1);

    const created = await Service.findOne({ slug: "bulk-valid-service" });
    assert.ok(created);
    assert.equal(created.status, "draft");
    assert.equal(created.verificationStatus, "unverified");
  });
});
