const mongoose = require("mongoose");
const { ExamPaper, EXAM_TYPES, EXAM_STAGES, PRELIMS_PAPERS } = require("../models/exam-paper.model");

type Payload = { _id?: string; examType?: string; group?: string | null; stage?: string; paper?: string | null; label?: string | null; title?: string; year?: string | number; pdfId?: string };
type StatusError = Error & { statusCode: number };

const invalid = (message: string): StatusError => Object.assign(new Error(message), { statusCode: 400 });
const value = (input: unknown) => String(input ?? "").trim().toLowerCase();

const normalise = (payload: Payload, current: any = {}) => {
  const examType = value(payload.examType ?? current.examType);
  const stage = value(payload.stage ?? current.stage);
  const group = value(payload.group ?? current.group) || null;
  // `null` is intentional when an existing prelims item is changed to mains.
  const selectedPaper = Object.prototype.hasOwnProperty.call(payload, "paper") ? payload.paper : current.paper;
  const paper = value(selectedPaper) || null;
  const selectedLabel = Object.prototype.hasOwnProperty.call(payload, "label") ? payload.label : current.label;
  const label = String(selectedLabel ?? "").trim() || null;
  const title = String(payload.title ?? current.title ?? "").trim();
  const pdfId = String(payload.pdfId ?? current.pdfId ?? "").trim();
  const rawYear = payload.year ?? current.year;
  const year = Number(rawYear);

  if (!EXAM_TYPES.includes(examType)) throw invalid(`examType must be one of: ${EXAM_TYPES.join(", ")}`);
  if (!EXAM_STAGES.includes(stage)) throw invalid(`stage must be one of: ${EXAM_STAGES.join(", ")}`);
  if (examType === "tnpsc" && !["group-1", "group-2", "group-4"].includes(group)) throw invalid("TNPSC group is required.");
  if (examType === "tnpsc" && group === "group-4" && stage !== "prelims") throw invalid("Group 4 papers use the prelims stage.");
  if (examType === "upsc" && stage === "prelims" && !PRELIMS_PAPERS.includes(paper)) throw invalid("Prelims paper must be either gs or csat.");
  if ((stage === "mains" || examType === "tnpsc") && paper) throw invalid("This selection does not use a GS or CSAT paper type.");
  if (examType === "tnpsc" && stage === "mains" && !label) throw invalid("Paper label is required for TNPSC mains.");
  if (!title) throw invalid("title is required.");
  if (!Number.isInteger(year) || year < 1900 || year > 2100) throw invalid("year must be between 1900 and 2100.");
  if (!pdfId) throw invalid("pdfId is required.");
  return { examType, group: examType === "tnpsc" ? group : null, stage, paper: examType === "upsc" && stage === "prelims" ? paper : null, label: examType === "tnpsc" && stage === "mains" ? label : null, title, year, pdfId };
};

const ensureId = (id: string) => { if (!mongoose.isValidObjectId(id)) throw invalid("Invalid exam paper id."); };

const create = (body: Payload) => ExamPaper.create(normalise(body));
const getAll = () => ExamPaper.find().sort({ examType: 1, stage: 1, year: -1, createdAt: -1 });
const getById = (id: string) => { ensureId(id); return ExamPaper.findById(id); };
const update = async (body: Payload) => {
  if (!body._id) throw invalid("_id is required.");
  ensureId(body._id);
  const current = await ExamPaper.findById(body._id);
  if (!current) return null;
  return ExamPaper.findByIdAndUpdate(body._id, { $set: normalise(body, current) }, { new: true, runValidators: true });
};
const remove = (id: string) => { ensureId(id); return ExamPaper.findByIdAndDelete(id); };

module.exports = { create, getAll, getById, update, remove };
