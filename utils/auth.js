import jwt from "jsonwebtoken";

const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const JWT_OPTIONS = { algorithm: "HS256" };

export const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        sameSite: isProduction ? "None" : "Lax",
        secure: isProduction,
        path: "/",
    };
};

export const getTokenFromCookies = (cookieHeader = "") => {
    for (const part of cookieHeader.split(";")) {
        const [key, ...rest] = part.trim().split("=");
        if (key === "token") return rest.join("=");
    }
    return null;
};

// The token carries the user's tokenVersion; raising the version on the user invalidates it
export const setAuthCookie = (res, user) => {
    const token = jwt.sign({ id: user.id, tv: user.tokenVersion }, process.env.JWT_SECRET, {
        ...JWT_OPTIONS,
        expiresIn: Math.floor(TOKEN_LIFETIME_MS / 1000),
    });
    res.cookie("token", token, { ...getCookieOptions(), maxAge: TOKEN_LIFETIME_MS });
};

export const clearAuthCookie = (res) => res.clearCookie("token", getCookieOptions());

// Throws if the token is invalid or expired
export const decodeToken = (token) =>
    jwt.verify(token, process.env.JWT_SECRET, { algorithms: [JWT_OPTIONS.algorithm] });

// bcrypt only uses the first 72 bytes of a password
export const BCRYPT_MAX_BYTES = 72;
export const BCRYPT_ROUNDS = 12;
