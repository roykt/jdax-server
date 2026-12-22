"use strict";
const service = require("../services/team-member.service");
const sendError = (res, error) => res.status(error.statusCode || 500).send({
    success: false,
    message: error.message || "Something went wrong.",
    data: null,
});
const createTeamMember = async (req, res) => {
    try {
        const data = await service.create(req.body, req.file);
        return res.status(201).send({ success: true, message: "Team member created.", data });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const getTeamMembers = async (req, res) => {
    try {
        const type = typeof req.query.type === "string" ? req.query.type : undefined;
        if (req.query.type !== undefined && !type) {
            return res.status(400).send({ success: false, message: "Invalid type.", data: null });
        }
        const data = await service.getAll(type);
        return res.send({ success: true, message: "Team members fetched.", data });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const getTeamMember = async (req, res) => {
    try {
        const data = await service.getById(req.params.id);
        if (!data)
            return res.status(404).send({ success: false, message: "Team member not found.", data: null });
        return res.send({ success: true, message: "Team member fetched.", data });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const updateTeamMember = async (req, res) => {
    try {
        const data = await service.update({ ...req.body, _id: req.params.id }, req.file);
        if (!data)
            return res.status(404).send({ success: false, message: "Team member not found.", data: null });
        return res.send({ success: true, message: "Team member updated.", data });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const deleteTeamMember = async (req, res) => {
    try {
        const data = await service.remove(req.params.id);
        if (!data)
            return res.status(404).send({ success: false, message: "Team member not found.", data: null });
        return res.send({ success: true, message: "Team member deleted.", data });
    }
    catch (error) {
        return sendError(res, error);
    }
};
module.exports = { createTeamMember, getTeamMembers, getTeamMember, updateTeamMember, deleteTeamMember };
