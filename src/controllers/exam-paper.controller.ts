import type { Request, Response } from "express";

const service = require("../services/exam-paper.service");
type AppError = Error & { statusCode?: number };
const sendError = (res: Response, error: AppError) => res.status(error.statusCode || 500).send({ success: false, message: error.message || "Something went wrong.", data: null });

const createExamPaper = async (req: Request, res: Response) => { try { const data = await service.create(req.body); return res.status(201).send({ success: true, message: "Exam paper created.", data }); } catch (error) { return sendError(res, error as AppError); } };
const getExamPapers = async (_req: Request, res: Response) => { try { const data = await service.getAll(); return res.send({ success: true, message: "Exam papers fetched.", data }); } catch (error) { return sendError(res, error as AppError); } };
const getExamPaper = async (req: Request, res: Response) => { try { const data = await service.getById(req.params.id); if (!data) return res.status(404).send({ success: false, message: "Exam paper not found.", data: null }); return res.send({ success: true, message: "Exam paper fetched.", data }); } catch (error) { return sendError(res, error as AppError); } };
const updateExamPaper = async (req: Request, res: Response) => { try { const data = await service.update({ ...req.body, _id: req.params.id }); if (!data) return res.status(404).send({ success: false, message: "Exam paper not found.", data: null }); return res.send({ success: true, message: "Exam paper updated.", data }); } catch (error) { return sendError(res, error as AppError); } };
const deleteExamPaper = async (req: Request, res: Response) => { try { const data = await service.remove(req.params.id); if (!data) return res.status(404).send({ success: false, message: "Exam paper not found.", data: null }); return res.send({ success: true, message: "Exam paper deleted.", data }); } catch (error) { return sendError(res, error as AppError); } };

export = { createExamPaper, getExamPapers, getExamPaper, updateExamPaper, deleteExamPaper };
