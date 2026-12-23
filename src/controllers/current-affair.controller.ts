import type { Request, Response } from "express";

const service = require("../services/current-affair.service");
type AppError = Error & { statusCode?: number };
type UploadRequest = Request & { file?: any };
const error = (res: Response, value: AppError) => res.status(value.statusCode || 500).send({ success: false, message: value.message || "Something went wrong.", data: null });

const create = async (req: UploadRequest, res: Response) => { try { const data = await service.create(req.body, req.file); return res.status(201).send({ success: true, message: "Current affair created.", data }); } catch (value) { return error(res, value as AppError); } };
const getAll = async (req: Request, res: Response) => { try { const data = await service.getAll(req.query); return res.send({ success: true, message: "Current affairs fetched.", data }); } catch (value) { return error(res, value as AppError); } };
const getById = async (req: Request, res: Response) => { try { const data = await service.getById(req.params.id); if (!data) return res.status(404).send({ success: false, message: "Current affair not found.", data: null }); return res.send({ success: true, message: "Current affair fetched.", data }); } catch (value) { return error(res, value as AppError); } };
const update = async (req: UploadRequest, res: Response) => { try { const data = await service.update({ ...req.body, _id: req.params.id }, req.file); if (!data) return res.status(404).send({ success: false, message: "Current affair not found.", data: null }); return res.send({ success: true, message: "Current affair updated.", data }); } catch (value) { return error(res, value as AppError); } };
const remove = async (req: Request, res: Response) => { try { const data = await service.remove(req.params.id); if (!data) return res.status(404).send({ success: false, message: "Current affair not found.", data: null }); return res.send({ success: true, message: "Current affair deleted.", data }); } catch (value) { return error(res, value as AppError); } };

export = { create, getAll, getById, update, remove };
