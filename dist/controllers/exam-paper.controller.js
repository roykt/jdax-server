"use strict";
const service = require("../services/exam-paper.service");
const sendError = (res, error) => res.status(error.statusCode || 500).send({ success: false, message: error.message || "Something went wrong.", data: null });
const createExamPaper = async (req, res) => { try {
    const data = await service.create(req.body);
    return res.status(201).send({ success: true, message: "Exam paper created.", data });
}
catch (error) {
    return sendError(res, error);
} };
const getExamPapers = async (_req, res) => { try {
    const data = await service.getAll();
    return res.send({ success: true, message: "Exam papers fetched.", data });
}
catch (error) {
    return sendError(res, error);
} };
const getExamPaper = async (req, res) => { try {
    const data = await service.getById(req.params.id);
    if (!data)
        return res.status(404).send({ success: false, message: "Exam paper not found.", data: null });
    return res.send({ success: true, message: "Exam paper fetched.", data });
}
catch (error) {
    return sendError(res, error);
} };
const updateExamPaper = async (req, res) => { try {
    const data = await service.update({ ...req.body, _id: req.params.id });
    if (!data)
        return res.status(404).send({ success: false, message: "Exam paper not found.", data: null });
    return res.send({ success: true, message: "Exam paper updated.", data });
}
catch (error) {
    return sendError(res, error);
} };
const deleteExamPaper = async (req, res) => { try {
    const data = await service.remove(req.params.id);
    if (!data)
        return res.status(404).send({ success: false, message: "Exam paper not found.", data: null });
    return res.send({ success: true, message: "Exam paper deleted.", data });
}
catch (error) {
    return sendError(res, error);
} };
module.exports = { createExamPaper, getExamPapers, getExamPaper, updateExamPaper, deleteExamPaper };
