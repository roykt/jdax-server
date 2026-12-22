import type { Request, Response } from "express";

const service = require("../services/team-member.service");
type AppError = Error & { statusCode?: number };
type UploadRequest = Request & { file?: any };

const sendError = (res: Response, error: AppError) =>
  res.status(error.statusCode || 500).send({
    success: false,
    message: error.message || "Something went wrong.",
    data: null,
  });

const createTeamMember = async (req: UploadRequest, res: Response) => {
  try {
    const data = await service.create(req.body, req.file);
    return res.status(201).send({ success: true, message: "Team member created.", data });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};
const getTeamMembers = async (req: Request, res: Response) => {
  try {
    const type = typeof req.query.type === "string" ? req.query.type : undefined;
    if (req.query.type !== undefined && !type) {
      return res.status(400).send({ success: false, message: "Invalid type.", data: null });
    }
    const data = await service.getAll(type);
    return res.send({ success: true, message: "Team members fetched.", data });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};
const getTeamMember = async (req: Request, res: Response) => {
  try {
    const data = await service.getById(req.params.id);
    if (!data) return res.status(404).send({ success: false, message: "Team member not found.", data: null });
    return res.send({ success: true, message: "Team member fetched.", data });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};
const updateTeamMember = async (req: UploadRequest, res: Response) => {
  try {
    const data = await service.update({ ...req.body, _id: req.params.id }, req.file);
    if (!data) return res.status(404).send({ success: false, message: "Team member not found.", data: null });
    return res.send({ success: true, message: "Team member updated.", data });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};
const deleteTeamMember = async (req: Request, res: Response) => {
  try {
    const data = await service.remove(req.params.id);
    if (!data) return res.status(404).send({ success: false, message: "Team member not found.", data: null });
    return res.send({ success: true, message: "Team member deleted.", data });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};

export = { createTeamMember, getTeamMembers, getTeamMember, updateTeamMember, deleteTeamMember };
