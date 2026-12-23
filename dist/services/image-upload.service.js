"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { PutObjectCommand, S3Client } = require("@aws-sdk/client-s3");
const sharp = require("sharp");
const { randomUUID } = require("crypto");
const fail = (message, statusCode = 500) => Object.assign(new Error(message), { statusCode });
const getConfig = () => {
    const region = process.env.AWS_REGION?.trim();
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!region || !bucket)
        throw fail("S3 is not configured. Set AWS_REGION and AWS_S3_BUCKET.", 503);
    return { region, bucket, publicBaseUrl: process.env.AWS_S3_PUBLIC_BASE_URL?.trim().replace(/\/$/, "") };
};
/** Convert source files before storage so neither the database nor CDN needs originals. */
const upload = async (file, folder = "uploads") => {
    if (!file)
        throw fail("image is required.", 400);
    if (!file.mimetype.startsWith("image/"))
        throw fail("Only image files are allowed.", 400);
    let optimised;
    try {
        optimised = await sharp(file.buffer, { failOn: "error", limitInputPixels: 40000000 })
            .rotate()
            .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82, effort: 4 })
            .toBuffer();
    }
    catch {
        throw fail("The uploaded file is not a valid image.", 400);
    }
    const { region, bucket, publicBaseUrl } = getConfig();
    const key = `${folder}/${new Date().getUTCFullYear()}/${String(new Date().getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
    try {
        await new S3Client({ region }).send(new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: optimised,
            ContentType: "image/webp",
            CacheControl: "public, max-age=31536000, immutable",
        }));
    }
    catch {
        throw fail("Could not upload the image to S3.", 502);
    }
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    const url = publicBaseUrl
        ? `${publicBaseUrl}/${encodedKey}`
        : `https://${bucket}.s3.${region}.amazonaws.com/${encodedKey}`;
    return {
        key,
        url,
        bytes: optimised.length,
        mimeType: "image/webp",
    };
};
const uploadPdf = async (file, folder = "current-affairs") => {
    if (!file || file.mimetype !== "application/pdf")
        throw fail("Only PDF files are allowed.", 400);
    if (!file.buffer.subarray(0, 4).equals(Buffer.from("%PDF")))
        throw fail("The uploaded file is not a valid PDF.", 400);
    const { region, bucket, publicBaseUrl } = getConfig();
    const key = `${folder}/${new Date().getUTCFullYear()}/${String(new Date().getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.pdf`;
    try {
        await new S3Client({ region }).send(new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: file.buffer,
            ContentType: "application/pdf",
            ContentDisposition: "inline",
            CacheControl: "public, max-age=31536000, immutable",
        }));
    }
    catch {
        throw fail("Could not upload the PDF to S3.", 502);
    }
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    const url = publicBaseUrl ? `${publicBaseUrl}/${encodedKey}` : `https://${bucket}.s3.${region}.amazonaws.com/${encodedKey}`;
    return { key, url, bytes: file.buffer.length, mimeType: "application/pdf" };
};
module.exports = { upload, uploadPdf };
