const mongoose = require("mongoose");
const {
  CurrentAffair,
  CURRENT_AFFAIR_TYPES,
} = require("../models/current-affair.model");
const uploadService = require("./image-upload.service");

type CurrentAffairPayload = {
  _id?: string;
  title?: string;
  type?: string;
  publishedAt?: string | Date;
  fileUrl?: string;
  fileSize?: string;
  description?: string;
  isPublished?: boolean | string;
};
type StatusError = Error & { statusCode: number };

const invalid = (message: string): StatusError =>
  Object.assign(new Error(message), { statusCode: 400 });

const normalise = (payload: CurrentAffairPayload, current: any = {}) => {
  const title = String(payload.title ?? current.title ?? "").trim();
  const type = String(payload.type ?? current.type ?? "")
    .trim()
    .toLowerCase();
  const fileUrl = String(payload.fileUrl ?? current.fileUrl ?? "").trim();
  const fileSize = String(payload.fileSize ?? current.fileSize ?? "").trim();
  const description = String(
    payload.description ?? current.description ?? "",
  ).trim();
  const publishedAtValue = payload.publishedAt ?? current.publishedAt;
  const publishedAt = new Date(publishedAtValue);
  const rawPublished = payload.isPublished ?? current.isPublished ?? true;
  const isPublished = rawPublished === true || rawPublished === "true";

  if (!title) throw invalid("title is required.");
  if (!CURRENT_AFFAIR_TYPES.includes(type)) {
    throw invalid(`type must be one of: ${CURRENT_AFFAIR_TYPES.join(", ")}`);
  }
  if (!publishedAtValue || Number.isNaN(publishedAt.getTime()))
    throw invalid("publishedAt must be a valid date.");
  try {
    const url = new URL(fileUrl);
    if (!/^https?:$/.test(url.protocol)) throw new Error();
  } catch {
    throw invalid("fileUrl must be a valid HTTP(S) URL.");
  }
  return {
    title,
    type,
    publishedAt,
    fileUrl,
    fileSize,
    description,
    isPublished,
  };
};

const ensureId = (id: string) => {
  if (!mongoose.isValidObjectId(id))
    throw invalid("Invalid current affair id.");
};

const create = async (body: CurrentAffairPayload, file?: any) => {
  const data = normalise(file ? { ...body, fileUrl: "https://pending-upload.local" } : body);
  if (file) {
    const uploaded = await uploadService.uploadPdf(file, "current-affairs");
    data.fileUrl = uploaded.url;
    if (!data.fileSize) data.fileSize = `${(uploaded.bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return CurrentAffair.create(data);
};
const getAll = (
  filters: {
    year?: string;
    type?: string;
    search?: string;
    published?: string;
  } = {},
) => {
  const query: any = {};
  if (filters.year !== undefined) {
    const year = Number(filters.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100)
      throw invalid("year must be valid.");
    query.publishedAt = {
      $gte: new Date(Date.UTC(year, 0, 1)),
      $lt: new Date(Date.UTC(year + 1, 0, 1)),
    };
  }
  if (filters.type) {
    const type = filters.type.trim().toLowerCase();
    if (!CURRENT_AFFAIR_TYPES.includes(type))
      throw invalid(`type must be one of: ${CURRENT_AFFAIR_TYPES.join(", ")}`);
    query.type = type;
  }
  if (filters.search?.trim())
    query.title = { $regex: filters.search.trim(), $options: "i" };
  if (filters.published === "true") query.isPublished = true;
  if (filters.published === "false") query.isPublished = false;
  return CurrentAffair.find(query).sort({ publishedAt: -1, createdAt: -1 });
};
const getById = (id: string) => {
  ensureId(id);
  return CurrentAffair.findById(id);
};
const update = async (body: CurrentAffairPayload, file?: any) => {
  if (!body._id) throw invalid("_id is required.");
  ensureId(body._id);
  const current = await CurrentAffair.findById(body._id);
  if (!current) return null;
  const data = normalise(file ? { ...body, fileUrl: "https://pending-upload.local" } : body, current);
  if (file) {
    const uploaded = await uploadService.uploadPdf(file, "current-affairs");
    data.fileUrl = uploaded.url;
    if (!data.fileSize) data.fileSize = `${(uploaded.bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return CurrentAffair.findByIdAndUpdate(
    body._id,
    { $set: data },
    { new: true, runValidators: true },
  );
};
const remove = (id: string) => {
  ensureId(id);
  return CurrentAffair.findByIdAndDelete(id);
};

module.exports = { create, getAll, getById, update, remove };
