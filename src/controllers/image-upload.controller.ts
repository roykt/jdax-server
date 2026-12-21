import type { Request, Response } from "express";

const imageUploadService = require("../services/image-upload.service");

type AppError = Error & { statusCode?: number; code?: string };
type UploadRequest = Request & { file?: any };

const uploadImage = async (req: UploadRequest, res: Response) => {
  try {
    const data = await imageUploadService.upload(req.file);
    return res.status(201).send({ success: true, message: "Image uploaded and optimized.", data });
  } catch (error) {
    const appError = error as AppError;
    const status = appError.code === "LIMIT_FILE_SIZE" ? 400 : appError.statusCode || 500;
    return res.status(status).send({ success: false, message: appError.message || "Image upload failed.", data: null });
  }
};

export = { uploadImage };
