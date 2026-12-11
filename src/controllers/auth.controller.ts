import type { Request, Response } from "express";

const service = require("../services/auth.service");

const sessionCookie = (res: Response, token: string) => {
  const isProduction = process.env.NODE_ENV === "production";
  res.cookie("jdax_admin_session", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
};

type AppError = Error & { statusCode?: number };

const sendError = (res: Response, error: AppError) => {
  const status = error.statusCode || 500;
  if (status === 500) console.error("Authentication error:", error);
  return res.status(status).send({ success: false, message: error.message || "Something went wrong.", data: null });
};

const register = async (req: Request, res: Response) => {
  try {
    if (!process.env.ADMIN_REGISTRATION_SECRET || req.get("x-admin-registration-key") !== process.env.ADMIN_REGISTRATION_SECRET) {
      return res.status(403).send({ success: false, message: "Admin registration is disabled.", data: null });
    }
    const data = await service.register(req.body);
    return res.status(201).send({ success: true, message: "User registered successfully.", data: { user: data.user } });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};

const login = async (req: Request, res: Response) => {
  try {
    const data = await service.login(req.body);
    sessionCookie(res, data.token);
    return res.status(200).send({ success: true, message: "Login successful.", data: { user: data.user } });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};

const me = async (req: Request & { userId?: string }, res: Response) => {
  try {
    const user = await service.getUser(req.userId);
    if (!user) return res.status(404).send({ success: false, message: "User not found.", data: null });
    return res.status(200).send({ success: true, data: user });
  } catch (error) {
    return sendError(res, error as AppError);
  }
};

const logout = (_req: Request, res: Response) => {
  res.clearCookie("jdax_admin_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", path: "/" });
  return res.status(200).send({ success: true, message: "Logged out.", data: null });
};

export = { register, login, me, logout };
