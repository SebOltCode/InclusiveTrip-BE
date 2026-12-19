import bcrypt from 'bcrypt';
import User from '../models/UserModel.js';
import { HttpError } from '../utils/httpError.js';
import { BCRYPT_ROUNDS, clearAuthCookie, decodeToken, getTokenFromCookies, setAuthCookie } from '../utils/auth.js';

// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer', BCRYPT_ROUNDS);

export const register = async (req, res) => {
    // roleId, blocked etc. are intentionally ignored: new users always get the default role
    const { firstName, lastName, email, password } = req.body;
    const alreadyExists = await User.findOne({ where: { email } });
    if (alreadyExists) throw new HttpError(409, "User already exists");

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await User.create({ firstName, lastName, email, password: hashedPassword });
    res.status(201).json({ success: 'welcome on board' });
};

export const signin = async (req, res) => {
    const { email, password } = req.body;

    const existingUser = await User.scope('withPassword').findOne({ where: { email } });
    // Same message (and timing) for unknown email and wrong password, so accounts can't be enumerated
    const isMatch = await bcrypt.compare(password, existingUser?.password ?? DUMMY_HASH);
    if (!existingUser || !isMatch) throw new HttpError(401, "Invalid email or password");
    if (existingUser.blocked) throw new HttpError(403, "This account is blocked");

    setAuthCookie(res, existingUser);
    res.status(200).json(existingUser);
};

// Invalidates every token of the user (all devices), not only the cookie in this browser
export const signout = async (req, res) => {
    const token = getTokenFromCookies(req.headers.cookie);
    if (token) {
        try {
            const { id, tv } = decodeToken(token);
            await User.increment('tokenVersion', { where: { id, tokenVersion: tv } });
        } catch {
            // invalid or expired token: nothing to revoke
        }
    }
    clearAuthCookie(res);
    res.status(200).json({ success: 'goodbye' });
};

export const me = async (req, res) => {
    res.status(200).json(req.user);
};
