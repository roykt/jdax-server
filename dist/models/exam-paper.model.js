"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { model, Schema } = require("mongoose");
const EXAM_TYPES = ["upsc", "tnpsc"];
const EXAM_STAGES = ["prelims", "mains"];
const PRELIMS_PAPERS = ["gs", "csat"];
const examPaperSchema = new Schema({
    examType: { type: String, required: true, enum: EXAM_TYPES, lowercase: true, trim: true },
    group: { type: String, enum: ["group-1", "group-2", "group-4", null], default: null },
    stage: { type: String, required: true, enum: EXAM_STAGES, lowercase: true, trim: true },
    // Prelims is restricted to GS and CSAT. TNPSC mains can also have a display label.
    paper: { type: String, default: null, enum: PRELIMS_PAPERS },
    label: { type: String, default: null, trim: true },
    title: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1900, max: 2100 },
    pdfId: { type: String, required: true, trim: true },
}, { timestamps: true });
const ExamPaper = model("ExamPaper", examPaperSchema);
module.exports = { ExamPaper, EXAM_TYPES, EXAM_STAGES, PRELIMS_PAPERS };
