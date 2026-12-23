const express = require("express");
const healthRoutes = require("./healthRoutes");
const authRoutes = require("./authRoutes");
const categoryRoutes = require("./categoryRoutes");
const serviceRoutes = require("./serviceRoutes");
const schemeRoutes = require("./schemeRoutes");
const guideRoutes = require("./guideRoutes");
const sourceRoutes = require("./sourceRoutes");
const searchRoutes = require("./searchRoutes");
const adminRoutes = require("./adminRoutes");
const feedbackRoutes = require("./feedbackRoutes");
const bookmarkRoutes = require("./bookmarkRoutes");
const userRoutes = require("./userRoutes");
const aiRoutes = require("./aiRoutes");
const geographyRoutes = require("./geographyRoutes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/services", serviceRoutes);
router.use("/schemes", schemeRoutes);
router.use("/guides", guideRoutes);
router.use("/sources", sourceRoutes);
router.use("/search", searchRoutes);
router.use("/admin", adminRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/bookmarks", bookmarkRoutes);
router.use("/users", userRoutes);
router.use("/ai", aiRoutes);
router.use("/geography", geographyRoutes);

module.exports = router;
