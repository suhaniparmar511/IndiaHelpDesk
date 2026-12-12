const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-ci";
process.env.FRONTEND_URL = "http://localhost:3000";

const app = require("../app");
const {
  connectDatabase,
  disconnectDatabase,
} = require("../config/database");
const Admin = require("../models/Admin");
const User = require("../models/User");

let mongoServer;
let adminToken;
let userToken;
let secondUserToken;
let categoryId;
let serviceId;
let schemeId;
let sourceId;
let guideId;
let bookmarkId;
let feedbackId;

describe("IndiaHelpDesk Backend API Integration Tests", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const connected = await connectDatabase(mongoServer.getUri());
    assert.equal(connected, true, "MongoDB Memory Server should connect");

    const passwordHash = await bcrypt.hash("AdminPass123!", 10);
    await Admin.create({
      name: "Test Admin",
      email: "admin@indiahelpdesk.test",
      passwordHash,
      status: "active",
    });

    const adminLogin = await request(app)
      .post("/api/auth/admin/login")
      .send({ email: "admin@indiahelpdesk.test", password: "AdminPass123!" });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.data.user.role, "admin");
    assert.equal(adminLogin.body.data.user.passwordHash, undefined);
    adminToken = adminLogin.body.data.token;

    const adminMe = await request(app)
      .get("/api/auth/admin/me")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminMe.status, 200);
    assert.equal(adminMe.body.data.email, "admin@indiahelpdesk.test");
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("1. Health endpoint reports connected database, dbName, and CORS header", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:3000");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, "ok");
    assert.equal(res.body.data.database, "connected");
    assert.equal(res.body.data.databaseName, "test");
    assert.equal(res.headers["access-control-allow-origin"], "http://localhost:3000");
  });

  it("2. User Auth & Collection Separation: register/login in users, profile CRUD, cross-collection isolation", async () => {
    const reg = await request(app).post("/api/auth/user/register").send({
      name: "Citizen One",
      email: "citizen1@test.in",
      password: "Password123!",
      role: "admin",
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.data.user.role, "user");
    assert.equal(reg.body.data.user.passwordHash, undefined);
    userToken = reg.body.data.token;

    // Duplicate registration must fail
    const dupReg = await request(app).post("/api/auth/user/register").send({
      name: "Citizen Dup",
      email: "citizen1@test.in",
      password: "Password123!",
    });
    assert.equal(dupReg.status, 409);

    const loginRes = await request(app).post("/api/auth/user/login").send({
      email: "citizen1@test.in",
      password: "Password123!",
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.data.user.role, "user");

    const me = await request(app)
      .get("/api/auth/user/me")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.email, "citizen1@test.in");

    // Profile GET & PUT
    const profRes = await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(profRes.status, 200);
    assert.equal(profRes.body.data.name, "Citizen One");

    const updProf = await request(app)
      .put("/api/users/profile")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Citizen One Updated", preferredLanguage: "gu" });
    assert.equal(updProf.status, 200);
    assert.equal(updProf.body.data.preferredLanguage, "gu");

    // Cross-collection isolation checks
    const adminViaUserLogin = await request(app)
      .post("/api/auth/user/login")
      .send({ email: "admin@indiahelpdesk.test", password: "AdminPass123!" });
    assert.equal(adminViaUserLogin.status, 401);

    const userViaAdminLogin = await request(app)
      .post("/api/auth/admin/login")
      .send({ email: "citizen1@test.in", password: "Password123!" });
    assert.equal(userViaAdminLogin.status, 401);

    const userOnAdminMe = await request(app)
      .get("/api/auth/admin/me")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(userOnAdminMe.status, 403);

    const adminOnUserProfile = await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminOnUserProfile.status, 403);

    const logoutRes = await request(app).post("/api/auth/user/logout");
    assert.equal(logoutRes.status, 200);

    const reg2 = await request(app).post("/api/auth/user/register").send({
      name: "Citizen Two",
      email: "citizen2@test.in",
      password: "Password123!",
    });
    secondUserToken = reg2.body.data.token;
  });

  it("3. Invalid login, expired token, disabled account, unauthorized & citizen RBAC rejection", async () => {
    const badLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "citizen1@test.in", password: "WrongPassword" });
    assert.equal(badLogin.status, 401);

    const expiredToken = jwt.sign(
      { sub: "000000000000000000000001", role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${expiredToken}`);
    assert.equal(expiredRes.status, 401);

    const noAuthBookmarks = await request(app).get("/api/bookmarks");
    assert.equal(noAuthBookmarks.status, 401);

    const noAuthPostService = await request(app).post("/api/services").send({});
    assert.equal(noAuthPostService.status, 401);

    const citizenPostService = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${userToken}`)
      .send({});
    assert.equal(citizenPostService.status, 403);

    const citizenStats = await request(app)
      .get("/api/admin/dashboard/stats")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(citizenStats.status, 403);

    const citizenCreateAdmin = await request(app)
      .post("/api/admin/admins")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "Rogue Admin",
        email: "rogue@test.in",
        password: "Password123!",
      });
    assert.equal(citizenCreateAdmin.status, 403);

    // Suspend Citizen Two and verify login & /auth/me are blocked (403)
    const usersList = await request(app)
      .get("/api/admin/users?role=user")
      .set("Authorization", `Bearer ${adminToken}`);
    const citizenTwo = usersList.body.data.find(
      (u) => u.email === "citizen2@test.in"
    );
    const suspendRes = await request(app)
      .patch(`/api/admin/users/${citizenTwo.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "suspended" });
    assert.equal(suspendRes.status, 200);

    const suspendedMe = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${secondUserToken}`);
    assert.equal(suspendedMe.status, 403);

    const suspendedLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "citizen2@test.in", password: "Password123!" });
    assert.equal(suspendedLogin.status, 403);

    // Re-activate Citizen Two for subsequent bookmark ownership test
    await request(app)
      .patch(`/api/admin/users/${citizenTwo.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "active" });
  });

  it("4. Category CRUD & duplicate slug rejection", async () => {
    const createRes = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: { en: "Certificates", hi: "प्रमाणपत्र", gu: "પ્રમાણપત્રો" },
        slug: "certificates",
        description: { en: "Official certificates", gu: "સત્તાવાર પ્રમાણપત્રો" },
        status: "published",
      });
    assert.equal(createRes.status, 201);
    categoryId = createRes.body.data.id;

    // Duplicate slug returns 409
    const dupCat = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: { en: "Certificates Duplicate" },
        slug: "certificates",
      });
    assert.equal(dupCat.status, 409);

    const listRes = await request(app).get("/api/categories?lang=gu");
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data[0].name, "પ્રમાણપત્રો");

    const bySlugRes = await request(app).get("/api/categories/certificates?lang=hi");
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.data.name, "प्रमाणपत्र");

    const updateRes = await request(app)
      .put(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ displayOrder: 2 });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.displayOrder, 2);
  });

  it("5. Official Sources CRUD & manual admin verification only", async () => {
    const createSrc = await request(app)
      .post("/api/sources")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Digital Gujarat Portal",
        url: "https://www.digitalgujarat.gov.in/",
        sourceType: "state_portal",
        state: "Gujarat",
      });
    assert.equal(createSrc.status, 201);
    assert.equal(createSrc.body.data.verificationStatus, "unverified");
    sourceId = createSrc.body.data._id;

    const listSrc = await request(app).get("/api/sources");
    assert.equal(listSrc.status, 200);
    assert.equal(listSrc.body.data.length, 1);

    const updateSrc = await request(app)
      .put(`/api/sources/${sourceId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ notes: "Primary Gujarat citizen portal" });
    assert.equal(updateSrc.status, 200);

    const verifySrc = await request(app)
      .patch(`/api/sources/${sourceId}/verification`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ verificationStatus: "verified" });
    assert.equal(verifySrc.status, 200);
    assert.equal(verifySrc.body.data.verificationStatus, "verified");
    assert.ok(verifySrc.body.data.lastVerifiedAt);
  });

  it("6. Service CRUD, status, verification, duplicate slug & multilingual fallback", async () => {
    const createRes = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: { en: "Income Certificate", hi: "आय प्रमाणपत्र", gu: "આવકનો દાખલો" },
        slug: "income-certificate",
        shortDescription: { en: "Gujarat income proof", gu: "ગુજરાત આવક પુરાવો" },
        category: categoryId,
        state: "Gujarat",
        serviceType: "state",
        officialSources: [sourceId],
        featured: true,
        status: "published",
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.verificationStatus, "unverified");
    serviceId = createRes.body.data.id;

    const dupSvc = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: { en: "Duplicate Service" },
        slug: "income-certificate",
        category: categoryId,
      });
    assert.equal(dupSvc.status, 409);

    const guRes = await request(app).get("/api/services/income-certificate?lang=gu");
    assert.equal(guRes.status, 200);
    assert.equal(guRes.body.data.title, "આવકનો દાખલો");

    const hiRes = await request(app).get("/api/services/income-certificate?lang=hi");
    assert.equal(hiRes.status, 200);
    assert.equal(hiRes.body.data.title, "आय प्रमाणपत्र");
    assert.equal(hiRes.body.data.shortDescription, "Gujarat income proof");

    const putRes = await request(app)
      .put(`/api/services/${serviceId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ department: "Revenue Department, Gujarat" });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.data.department, "Revenue Department, Gujarat");

    const verifyRes = await request(app)
      .patch(`/api/services/${serviceId}/verification`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ verificationStatus: "verified" });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.verificationStatus, "verified");
  });

  it("7. Scheme CRUD & multilingual retrieval", async () => {
    const createRes = await request(app)
      .post("/api/schemes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: { en: "Student Scholarship", hi: "छात्र छात्रवृत्ति", gu: "વિદ્યાર્થી શિષ્યવૃત્તિ" },
        slug: "student-scholarship",
        shortDescription: { en: "Support for students" },
        category: categoryId,
        state: "Gujarat",
        schemeType: "state",
        status: "published",
      });
    assert.equal(createRes.status, 201);
    schemeId = createRes.body.data.id;

    const putRes = await request(app)
      .put(`/api/schemes/${schemeId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ department: "Education Department" });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.data.department, "Education Department");

    const getRes = await request(app).get("/api/schemes/student-scholarship?lang=gu");
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.name, "વિદ્યાર્થી શિષ્યવૃત્તિ");
  });

  it("8. ServiceGuide CRUD & service-linked retrieval", async () => {
    const createGuide = await request(app)
      .post("/api/guides")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: {
          en: "How to Apply for Income Certificate",
          gu: "આવકના દાખલા માટે અરજી કેવી રીતે કરવી",
        },
        slug: "how-to-apply-income-certificate",
        service: serviceId,
        introduction: { en: "Step-by-step guide" },
        status: "published",
      });
    assert.equal(createGuide.status, 201);
    guideId = createGuide.body.data.id;

    const getBySlug = await request(app).get(
      "/api/guides/how-to-apply-income-certificate?lang=gu"
    );
    assert.equal(getBySlug.status, 200);
    assert.equal(
      getBySlug.body.data.title,
      "આવકના દાખલા માટે અરજી કેવી રીતે કરવી"
    );

    const updateGuide = await request(app)
      .put(`/api/guides/${guideId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ language: "gu" });
    assert.equal(updateGuide.status, 200);
  });

  it("9. Unified search with category/state filtering, sorting, pagination & language", async () => {
    const searchRes = await request(app).get(
      "/api/search?q=Income&state=Gujarat&category=certificates&sort=title_asc&lang=gu"
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.services.length, 1);
    assert.equal(searchRes.body.data.services[0].title, "આવકનો દાખલો");
    assert.equal(searchRes.body.data.guides.length, 1);

    const noCatMatch = await request(app).get(
      "/api/search?q=Income&category=nonexistent-cat"
    );
    assert.equal(noCatMatch.status, 200);
    assert.equal(noCatMatch.body.pagination.total, 0);

    const pageRes = await request(app).get("/api/services?page=1&limit=1");
    assert.equal(pageRes.status, 200);
    assert.equal(pageRes.body.pagination.page, 1);
    assert.equal(pageRes.body.pagination.limit, 1);
    assert.equal(pageRes.body.pagination.total, 1);
    assert.equal(pageRes.body.pagination.totalPages, 1);
  });

  it("10. Feedback submission & admin management", async () => {
    const submitRes = await request(app).post("/api/feedback").send({
      name: "Citizen One",
      email: "citizen1@test.in",
      subject: "Link check",
      message: "Please verify the Digital Gujarat portal link.",
      relatedService: serviceId,
    });
    assert.equal(submitRes.status, 201);
    feedbackId = submitRes.body.data._id;

    const adminList = await request(app)
      .get("/api/feedback")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminList.status, 200);
    assert.equal(adminList.body.data.length, 1);

    const statusRes = await request(app)
      .patch(`/api/feedback/${feedbackId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "reviewed" });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.status, "reviewed");
  });

  it("11. Bookmark ownership & duplicate prevention", async () => {
    const createRes = await request(app)
      .post("/api/bookmarks")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ itemType: "service", itemId: serviceId });
    assert.equal(createRes.status, 201);
    bookmarkId = createRes.body.data._id;

    const dupRes = await request(app)
      .post("/api/bookmarks")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ itemType: "service", itemId: serviceId });
    assert.equal(dupRes.status, 409);

    const otherDel = await request(app)
      .delete(`/api/bookmarks/${bookmarkId}`)
      .set("Authorization", `Bearer ${secondUserToken}`);
    assert.equal(otherDel.status, 404);
  });

  it("12. Admin dashboard analytics endpoints, admin management & activity logs", async () => {
    const [
      statsRes,
      overviewRes,
      growthRes,
      catDistRes,
      stateDistRes,
      verStatusRes,
      activityRes,
      recentContentRes,
    ] = await Promise.all([
      request(app).get("/api/admin/dashboard/stats").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/content-overview").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/monthly-growth").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/category-distribution").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/state-distribution").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/verification-status").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/recent-activity").set("Authorization", `Bearer ${adminToken}`),
      request(app).get("/api/admin/dashboard/recent-content").set("Authorization", `Bearer ${adminToken}`),
    ]);

    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.totalServices, 1);
    assert.equal(statsRes.body.data.publishedServices, 1);
    assert.equal(statsRes.body.data.totalSchemes, 1);
    assert.equal(statsRes.body.data.totalAdmins, 1);
    assert.equal(statsRes.body.data.totalRegisteredUsers, 2);
    assert.equal(statsRes.body.data.verifiedSources, 1);

    assert.equal(overviewRes.status, 200);
    assert.equal(overviewRes.body.data.publishedContent, 2);

    assert.equal(growthRes.status, 200);
    assert.ok(Array.isArray(growthRes.body.data));
    assert.ok(growthRes.body.data.length >= 1);

    assert.equal(catDistRes.status, 200);
    assert.equal(catDistRes.body.data[0].count, 1);

    assert.equal(stateDistRes.status, 200);
    assert.equal(stateDistRes.body.data[0].state, "Gujarat");

    assert.equal(verStatusRes.status, 200);
    assert.equal(verStatusRes.body.data.verified, 1);

    assert.equal(activityRes.status, 200);
    assert.ok(activityRes.body.data.length >= 1);

    assert.equal(recentContentRes.status, 200);
    assert.equal(recentContentRes.body.data.recentServices.length, 1);
    assert.equal(recentContentRes.body.data.recentSchemes.length, 1);
    assert.equal(recentContentRes.body.data.latestFeedback.length, 1);

    // Citizen user rejected from analytics
    const userAnalytics = await request(app)
      .get("/api/admin/dashboard/monthly-growth")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(userAnalytics.status, 403);

    const createAdminRes = await request(app)
      .post("/api/admin/admins")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Second Admin",
        email: "admin2@indiahelpdesk.test",
        password: "Password123!",
      });
    assert.equal(createAdminRes.status, 201);
    assert.equal(createAdminRes.body.data.role, "admin");

    const adminsList = await request(app)
      .get("/api/admin/admins")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminsList.status, 200);
    assert.equal(adminsList.body.data.length, 2);

    const delAdminRes = await request(app)
      .delete(`/api/admin/admins/${createAdminRes.body.data.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delAdminRes.status, 200);
  });

  it("13. Input validation, invalid IDs, 404 & DELETE cleanup", async () => {
    const badLang = await request(app).get("/api/services?lang=xx");
    assert.equal(badLang.status, 400);

    const missingFields = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({});
    assert.equal(missingFields.status, 400);
    assert.equal(missingFields.body.success, false);
    assert.ok(Array.isArray(missingFields.body.errors));

    const badId = await request(app).get("/api/services/id/not-an-objectid");
    assert.equal(badId.status, 400);

    const notFound = await request(app).get("/api/nonexistent-route");
    assert.equal(notFound.status, 404);

    // Phase 6 CMS endpoints: admin ?raw=true, category counts & safe delete, ID lookups
    const rawAdminSvc = await request(app)
      .get(`/api/services/id/${serviceId}?raw=true`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(rawAdminSvc.status, 200);
    assert.equal(typeof rawAdminSvc.body.data.title, "object");
    assert.equal(rawAdminSvc.body.data.title.gu, "આવકનો દાખલો");

    const rawPublicSvc = await request(app).get(`/api/services/id/${serviceId}?raw=true`);
    assert.equal(rawPublicSvc.status, 200);
    assert.equal(typeof rawPublicSvc.body.data.title, "string");

    const rawSchemeById = await request(app)
      .get(`/api/schemes/id/${schemeId}?raw=true`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(rawSchemeById.status, 200);
    assert.equal(typeof rawSchemeById.body.data.name, "object");

    const rawGuideById = await request(app)
      .get(`/api/guides/id/${guideId}?raw=true`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(rawGuideById.status, 200);
    assert.equal(typeof rawGuideById.body.data.title, "object");

    const adminCats = await request(app)
      .get("/api/categories?raw=true")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminCats.status, 200);
    assert.ok(adminCats.body.data[0].serviceCount >= 1);
    assert.ok(adminCats.body.data[0].schemeCount >= 1);

    const blockedCatDelete = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(blockedCatDelete.status, 409);

    const verifiedServices = await request(app)
      .get("/api/services?verificationStatus=verified")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(verifiedServices.status, 200);
    assert.equal(verifiedServices.body.data.length, 1);

    // Public categories endpoints & admin-only aliases + publish/unpublish visibility
    const svcCats = await request(app).get("/api/services/categories");
    assert.equal(svcCats.status, 200);
    const schCats = await request(app).get("/api/schemes/categories");
    assert.equal(schCats.status, 200);

    const userOnAdminSvc = await request(app)
      .get("/api/admin/services")
      .set("Authorization", `Bearer ${userToken}`);
    assert.equal(userOnAdminSvc.status, 403);

    const adminSvcList = await request(app)
      .get("/api/admin/services")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminSvcList.status, 200);

    const unpublishSvc = await request(app)
      .patch(`/api/admin/services/${serviceId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "draft" });
    assert.equal(unpublishSvc.status, 200);

    const hiddenPublicSvc = await request(app).get("/api/services");
    assert.equal(hiddenPublicSvc.status, 200);
    assert.equal(hiddenPublicSvc.body.data.length, 0);

    assert.equal(
      (await request(app).delete(`/api/guides/${guideId}`).set("Authorization", `Bearer ${adminToken}`)).status,
      200
    );
    assert.equal(
      (await request(app).delete(`/api/schemes/${schemeId}`).set("Authorization", `Bearer ${adminToken}`)).status,
      200
    );
    assert.equal(
      (await request(app).delete(`/api/services/${serviceId}`).set("Authorization", `Bearer ${adminToken}`)).status,
      200
    );
    assert.equal(
      (await request(app).delete(`/api/sources/${sourceId}`).set("Authorization", `Bearer ${adminToken}`)).status,
      200
    );
    assert.equal(
      (await request(app).delete(`/api/categories/${categoryId}`).set("Authorization", `Bearer ${adminToken}`)).status,
      200
    );
  });
});
