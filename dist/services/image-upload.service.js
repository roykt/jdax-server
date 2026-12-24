"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { PutObjectCommand, S3Client } = require("@aws-sdk/client-s3");
const sharp = require("sharp");
const { randomUUID } = require("crypto");
const fail = (message, statusCode = 500) => Object.assign(new Error(message), { statusCode });
const createS3Client = (region) => {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
    return new S3Client({
        region,
        ...(accessKeyId && secretAccessKey ? { credentials: { accessKeyId, secretAccessKey } } : {}),
    });
};
const getConfig = () => {
    const region = process.env.AWS_REGION?.trim();
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!region || !bucket)
        throw fail("S3 is not configured. Set AWS_REGION and AWS_S3_BUCKET.", 503);
    return { region, bucket, publicBaseUrl: process.env.AWS_S3_PUBLIC_BASE_URL?.trim().replace(/\/$/, "") };
};
/** Resize images and store them as JPEG or PNG. */
const upload = async (file, folder = "uploads") => {
    if (!file)
        throw fail("image is required.", 400);
    if (!file.mimetype.startsWith("image/"))
        throw fail("Only image files are allowed.", 400);
    let optimised;
    let mimeType;
    let extension;
    try {
        const image = sharp(file.buffer, { failOn: "error", limitInputPixels: 40000000 });
        const metadata = await image.metadata();
        const isJpeg = metadata.format === "jpeg";
        mimeType = isJpeg ? "image/jpeg" : "image/png";
        extension = isJpeg ? "jpg" : "png";
        const resized = image
            .rotate()
            .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true });
        optimised = await (isJpeg ? resized.jpeg({ quality: 82 }) : resized.png()).toBuffer();
    }
    catch {
        throw fail("The uploaded file is not a valid image.", 400);
    }
    const { region, bucket, publicBaseUrl } = getConfig();
    const key = `${folder}/${new Date().getUTCFullYear()}/${String(new Date().getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${extension}`;
    try {
        await createS3Client(region).send(new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: optimised,
            ContentType: mimeType,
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
        mimeType,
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
        await createS3Client(region).send(new PutObjectCommand({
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
