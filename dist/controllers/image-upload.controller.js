"use strict";
const imageUploadService = require("../services/image-upload.service");
const uploadImage = async (req, res) => {
    try {
        const data = await imageUploadService.upload(req.file);
        return res.status(201).send({ success: true, message: "Image uploaded and optimized.", data });
    }
    catch (error) {
        const appError = error;
        const status = appError.code === "LIMIT_FILE_SIZE" ? 400 : appError.statusCode || 500;
        return res.status(status).send({ success: false, message: appError.message || "Image upload failed.", data: null });
    }
};
module.exports = { uploadImage };
