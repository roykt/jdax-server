"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { model, Schema } = require("mongoose");
const CURRENT_AFFAIR_TYPES = ["weekly", "monthly", "revision"];
const currentAffairSchema = new Schema({
    title: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: CURRENT_AFFAIR_TYPES, lowercase: true, trim: true },
    publishedAt: { type: Date, required: true },
    fileUrl: { type: String, required: true, trim: true },
    fileSize: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    isPublished: { type: Boolean, default: true },
}, { timestamps: true });
currentAffairSchema.index({ publishedAt: -1, type: 1 });
const CurrentAffair = model("CurrentAffair", currentAffairSchema);
module.exports = { CurrentAffair, CURRENT_AFFAIR_TYPES };
