const express = require("express");
const controller = require("../controllers/exam-paper.controller");

const router = express.Router();
router.post("/", controller.createExamPaper);
router.get("/", controller.getExamPapers);
router.get("/:id", controller.getExamPaper);
router.put("/:id", controller.updateExamPaper);
router.delete("/:id", controller.deleteExamPaper);

module.exports = router;
