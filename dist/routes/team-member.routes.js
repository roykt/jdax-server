"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const controller = require("../controllers/team-member.controller");
const multer = require("multer");
const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => callback(null, file.mimetype.startsWith("image/")),
});
const imageFile = (req, res, next) => {
    upload.single("image")(req, res, (error) => {
        if (!error)
            return next();
        const message = error.code === "LIMIT_FILE_SIZE" ? "Image must be 10 MB or smaller." : error.message;
        return res.status(400).send({ success: false, message, data: null });
    });
};
router.post("/", imageFile, controller.createTeamMember);
router.get("/", controller.getTeamMembers);
router.get("/:id", controller.getTeamMember);
router.put("/:id", imageFile, controller.updateTeamMember);
router.delete("/:id", controller.deleteTeamMember);
module.exports = router;
