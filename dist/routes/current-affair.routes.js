"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const controller = require("../controllers/current-affair.controller");
const multer = require("multer");
const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => callback(null, file.mimetype === "application/pdf"),
});
const pdfFile = (req, res, next) => upload.single("file")(req, res, (error) => {
    if (!error)
        return next();
    const message = error.code === "LIMIT_FILE_SIZE" ? "PDF must be 20 MB or smaller." : error.message;
    return res.status(400).send({ success: false, message, data: null });
});
router.post("/", pdfFile, controller.create);
router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.put("/:id", pdfFile, controller.update);
router.delete("/:id", controller.remove);
module.exports = router;
