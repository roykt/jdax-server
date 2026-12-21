"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sharp = require("sharp");
const fail = (message, statusCode = 500) => Object.assign(new Error(message), { statusCode });
const getConfig = () => {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const apiToken = process.env.CLOUDFLARE_IMAGES_API_TOKEN?.trim();
    if (!accountId || !apiToken) {
        throw fail("Cloudflare Images is not configured. Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_IMAGES_API_TOKEN.", 503);
    }
    return { accountId, apiToken };
};
/** Convert source files before storage so neither the database nor CDN needs originals. */
const upload = async (file) => {
    if (!file)
        throw fail("image is required.", 400);
    if (!file.mimetype.startsWith("image/"))
        throw fail("Only image files are allowed.", 400);
    const { accountId, apiToken } = getConfig();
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
    const form = new FormData();
    form.append("file", new Blob([optimised], { type: "image/webp" }), "image.webp");
    form.append("metadata", JSON.stringify({ source: "jdax-server" }));
    let response;
    try {
        response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1`, {
            method: "POST",
            headers: { Authorization: `Bearer ${apiToken}` },
            body: form,
        });
    }
    catch {
        throw fail("Could not reach Cloudflare Images.", 502);
    }
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.success) {
        const message = payload?.errors?.[0]?.message || "Cloudflare Images rejected the upload.";
        throw fail(message, 502);
    }
    const variants = payload.result?.variants || [];
    const preferredVariant = process.env.CLOUDFLARE_IMAGES_VARIANT?.trim() || "public";
    const url = variants.find((variant) => variant.endsWith(`/${preferredVariant}`)) || variants[0];
    if (!url)
        throw fail("Cloudflare Images returned no delivery URL.", 502);
    return {
        id: payload.result.id,
        url,
        bytes: optimised.length,
        mimeType: "image/webp",
    };
};
module.exports = { upload };
