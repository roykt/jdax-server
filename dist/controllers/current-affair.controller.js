"use strict";
const service = require("../services/current-affair.service");
const error = (res, value) => res.status(value.statusCode || 500).send({ success: false, message: value.message || "Something went wrong.", data: null });
const create = async (req, res) => { try {
    const data = await service.create(req.body, req.file);
    return res.status(201).send({ success: true, message: "Current affair created.", data });
}
catch (value) {
    return error(res, value);
} };
const getAll = async (req, res) => { try {
    const data = await service.getAll(req.query);
    return res.send({ success: true, message: "Current affairs fetched.", data });
}
catch (value) {
    return error(res, value);
} };
const getById = async (req, res) => { try {
    const data = await service.getById(req.params.id);
    if (!data)
        return res.status(404).send({ success: false, message: "Current affair not found.", data: null });
    return res.send({ success: true, message: "Current affair fetched.", data });
}
catch (value) {
    return error(res, value);
} };
const update = async (req, res) => { try {
    const data = await service.update({ ...req.body, _id: req.params.id }, req.file);
    if (!data)
        return res.status(404).send({ success: false, message: "Current affair not found.", data: null });
    return res.send({ success: true, message: "Current affair updated.", data });
}
catch (value) {
    return error(res, value);
} };
const remove = async (req, res) => { try {
    const data = await service.remove(req.params.id);
    if (!data)
        return res.status(404).send({ success: false, message: "Current affair not found.", data: null });
    return res.send({ success: true, message: "Current affair deleted.", data });
}
catch (value) {
    return error(res, value);
} };
module.exports = { create, getAll, getById, update, remove };
