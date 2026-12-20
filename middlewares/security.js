import { rateLimit } from "express-rate-limit";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const limitMessage = { message: "Too many requests, please try again later" };

// Slows down password guessing; successful logins don't count against the limit
export const signinLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: limitMessage,
});

export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: limitMessage,
});

// General ceiling for all write requests (uploads, reviews, profile changes)
export const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    skip: (req) => SAFE_METHODS.has(req.method),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: limitMessage,
});

// CSRF protection: the auth cookie is sent cross-site (SameSite=None in production),
// so state-changing requests coming from a browser must originate from the frontend.
// Browsers always send an Origin header on cross-origin POST/PUT/DELETE requests.
export const requireTrustedOrigin = (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) return next();
    const origin = req.headers.origin;
    if (!origin) return next(); // non-browser clients (curl, server-to-server) carry no cookie by default
    if (origin === process.env.FRONTEND_URL) return next();
    return res.status(403).json({ message: "Request origin not allowed" });
};
