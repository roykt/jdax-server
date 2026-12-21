"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose = require("mongoose");
const { TeamMember, TEAM_MEMBER_TYPES } = require("../models/team-member.model");
const invalid = (message) => Object.assign(new Error(message), { statusCode: 400 });
const normaliseType = (type) => {
    const value = String(type ?? "").trim().toLowerCase();
    if (["core committee", "core committe", "core_committee"].includes(value)) {
        return "core-committee";
    }
    return value;
};
const normalise = (payload, current = {}) => {
    const title = String(payload.title ?? current.title ?? "").trim();
    const description = String(payload.description ?? current.description ?? "").trim();
    const image = String(payload.image ?? current.image ?? "").trim();
    const type = normaliseType(payload.type ?? current.type);
    if (!title)
        throw invalid("title is required.");
    if (!description)
        throw invalid("description is required.");
    if (!image)
        throw invalid("image is required.");
    if (!TEAM_MEMBER_TYPES.includes(type)) {
        throw invalid(`type must be one of: ${TEAM_MEMBER_TYPES.join(", ")}`);
    }
    return { title, description, image, type };
};
const ensureId = (id) => {
    if (!mongoose.isValidObjectId(id))
        throw invalid("Invalid team member id.");
};
const create = (body) => TeamMember.create(normalise(body));
const getAll = (type) => {
    const normalisedType = type === undefined ? undefined : normaliseType(type);
    if (normalisedType !== undefined && !TEAM_MEMBER_TYPES.includes(normalisedType)) {
        throw invalid(`type must be one of: ${TEAM_MEMBER_TYPES.join(", ")}`);
    }
    return TeamMember.find(normalisedType ? { type: normalisedType } : {}).sort({ type: 1, createdAt: -1 });
};
const getById = (id) => {
    ensureId(id);
    return TeamMember.findById(id);
};
const update = async (body) => {
    if (!body._id)
        throw invalid("_id is required.");
    ensureId(body._id);
    const current = await TeamMember.findById(body._id);
    if (!current)
        return null;
    return TeamMember.findByIdAndUpdate(body._id, { $set: normalise(body, current) }, { new: true, runValidators: true });
};
const remove = (id) => {
    ensureId(id);
    return TeamMember.findByIdAndDelete(id);
};
module.exports = { create, getAll, getById, update, remove };
