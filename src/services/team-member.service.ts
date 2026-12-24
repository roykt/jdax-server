const mongoose = require("mongoose");
const { TeamMember, TEAM_MEMBER_TYPES } = require("../models/team-member.model");
const imageUploadService = require("./image-upload.service");

type TeamMemberPayload = {
  _id?: string;
  title?: string;
  role?: string;
  description?: string;
  image?: string;
  type?: string;
};
type StatusError = Error & { statusCode: number };

const invalid = (message: string): StatusError =>
  Object.assign(new Error(message), { statusCode: 400 });

const normaliseType = (type: unknown) => {
  const value = String(type ?? "").trim().toLowerCase();
  if (["core committee", "core committe", "core_committee"].includes(value)) {
    return "core-committee";
  }
  return value;
};

const normalise = (payload: TeamMemberPayload, current: any = {}) => {
  const title = String(payload.title ?? current.title ?? "").trim();
  const role = String(payload.role ?? current.role ?? "").trim();
  const description = String(payload.description ?? current.description ?? "").trim();
  const image = String(payload.image ?? current.image ?? "").trim();
  const type = normaliseType(payload.type ?? current.type);

  if (!title) throw invalid("title is required.");
  if (!description) throw invalid("description is required.");
  if (!image) throw invalid("image is required.");
  if (!TEAM_MEMBER_TYPES.includes(type)) {
    throw invalid(`type must be one of: ${TEAM_MEMBER_TYPES.join(", ")}`);
  }

  return { title, role, description, image, type };
};

const ensureId = (id: string) => {
  if (!mongoose.isValidObjectId(id)) throw invalid("Invalid team member id.");
};

const create = async (body: TeamMemberPayload, file?: any) => {
  const data = normalise(file ? { ...body, image: "pending-upload" } : body);
  if (file) data.image = (await imageUploadService.upload(file, "team-members")).url;
  return TeamMember.create(data);
};
const getAll = (type?: string) => {
  const normalisedType = type === undefined ? undefined : normaliseType(type);
  if (normalisedType !== undefined && !TEAM_MEMBER_TYPES.includes(normalisedType)) {
    throw invalid(`type must be one of: ${TEAM_MEMBER_TYPES.join(", ")}`);
  }
  return TeamMember.find(normalisedType ? { type: normalisedType } : {}).sort({ type: 1, createdAt: -1 });
};
const getById = (id: string) => {
  ensureId(id);
  return TeamMember.findById(id);
};
const update = async (body: TeamMemberPayload, file?: any) => {
  if (!body._id) throw invalid("_id is required.");
  ensureId(body._id);
  const current = await TeamMember.findById(body._id);
  if (!current) return null;
  const data = normalise(file ? { ...body, image: "pending-upload" } : body, current);
  if (file) data.image = (await imageUploadService.upload(file, "team-members")).url;
  return TeamMember.findByIdAndUpdate(
    body._id,
    { $set: data },
    { new: true, runValidators: true },
  );
};
const remove = (id: string) => {
  ensureId(id);
  return TeamMember.findByIdAndDelete(id);
};

module.exports = { create, getAll, getById, update, remove };
