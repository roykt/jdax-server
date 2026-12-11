"use strict";
const service = require("../services/auth.service");
const sessionCookie = (res, token) => {
    const isProduction = process.env.NODE_ENV === "production";
    res.cookie("jdax_admin_session", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/",
    });
};
const sendError = (res, error) => {
    const status = error.statusCode || 500;
    if (status === 500)
        console.error("Authentication error:", error);
    return res.status(status).send({ success: false, message: error.message || "Something went wrong.", data: null });
};
const register = async (req, res) => {
    try {
        if (!process.env.ADMIN_REGISTRATION_SECRET || req.get("x-admin-registration-key") !== process.env.ADMIN_REGISTRATION_SECRET) {
            return res.status(403).send({ success: false, message: "Admin registration is disabled.", data: null });
        }
        const data = await service.register(req.body);
        return res.status(201).send({ success: true, message: "User registered successfully.", data: { user: data.user } });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const login = async (req, res) => {
    try {
        const data = await service.login(req.body);
        sessionCookie(res, data.token);
        return res.status(200).send({ success: true, message: "Login successful.", data: { user: data.user } });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const me = async (req, res) => {
    try {
        const user = await service.getUser(req.userId);
        if (!user)
            return res.status(404).send({ success: false, message: "User not found.", data: null });
        return res.status(200).send({ success: true, data: user });
    }
    catch (error) {
        return sendError(res, error);
    }
};
const logout = (_req, res) => {
    res.clearCookie("jdax_admin_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", path: "/" });
    return res.status(200).send({ success: true, message: "Logged out.", data: null });
};
module.exports = { register, login, me, logout };
