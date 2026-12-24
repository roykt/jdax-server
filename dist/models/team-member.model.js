"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { model, Schema } = require("mongoose");
const TEAM_MEMBER_TYPES = ["management", "council", "consultative", "core-committee", "faculty"];
const teamMemberSchema = new Schema({
    title: { type: String, required: true, trim: true },
    role: { type: String, trim: true, default: "" },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    type: {
        type: String,
        required: true,
        enum: TEAM_MEMBER_TYPES,
        lowercase: true,
        trim: true,
    },
}, { timestamps: true });
const TeamMember = model("TeamMember", teamMemberSchema);
module.exports = { TeamMember, TEAM_MEMBER_TYPES };
