import User from '../models/UserModel.js';
import Role from '../models/RoleModel.js';
import { decodeToken, getTokenFromCookies } from '../utils/auth.js';

const unauthorized = (res) => res.status(401).json({ message: 'Unauthorized. Please sign in' });

const verifyToken = async (req, res, next) => {
    const token = getTokenFromCookies(req.headers.cookie);
    if (!token) return unauthorized(res);

    let decoded;
    try {
        decoded = decodeToken(token);
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token. Please sign in again' });
    }

    try {
        const user = await User.findByPk(decoded.id, { include: [{ model: Role }] });
        // Tokens issued before a logout or password change carry an outdated version
        if (!user || decoded.tv !== user.tokenVersion) return unauthorized(res);
        if (user.blocked) return res.status(403).json({ message: 'This account is blocked' });
        req.userId = user.id;
        req.user = user;
        next();
    } catch (error) {
        next(error); // database errors are server errors, not auth errors
    }
};

export const isAdmin = (user) => user?.Role?.type?.toLowerCase() === 'admin';

export const requireAdmin = [
    verifyToken,
    (req, res, next) => {
        if (!isAdmin(req.user)) return res.status(403).json({ message: 'Admin rights required' });
        next();
    },
];

export default verifyToken;
