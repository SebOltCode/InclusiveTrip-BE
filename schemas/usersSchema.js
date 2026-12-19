import Joi from "joi";
import { BCRYPT_MAX_BYTES } from "../utils/auth.js";

const firstName = Joi.string().max(255).messages({
  "string.base": "First name must be a string",
  "string.empty": "First name is required",
  "any.required": "First name is required",
});
const lastName = Joi.string().max(255).messages({
  "string.base": "Last name must be a string",
  "string.empty": "Last name is required",
  "any.required": "Last name is required",
});
const email = Joi.string().email().max(255).messages({
  "string.base": "Email must be a string",
  "string.empty": "Email is required",
  "string.email": "Email must be a valid email address",
  "any.required": "Email is required",
});
// bcrypt ignores everything after 72 bytes, so longer passwords are rejected instead of silently cut
const password = Joi.string().min(8).max(BCRYPT_MAX_BYTES).custom((value, helpers) =>
  Buffer.byteLength(value, "utf8") > BCRYPT_MAX_BYTES ? helpers.error("string.maxBytes") : value
).messages({
  "string.base": "Password must be a string",
  "string.empty": "Password is required",
  "string.min": "Password must be at least 8 characters long",
  "string.max": `Password must not be longer than ${BCRYPT_MAX_BYTES} characters`,
  "string.maxBytes": `Password must not be longer than ${BCRYPT_MAX_BYTES} bytes`,
  "any.required": "Password is required",
});
const roleId = Joi.number().integer().messages({
  "number.base": "Role ID must be a number",
});
const blocked = Joi.boolean().messages({
  "boolean.base": "Blocked must be a boolean",
});

// Self-registration: role and blocked state can't be chosen by the user
export const registerSchema = Joi.object({
  firstName: firstName.required(),
  lastName: lastName.required(),
  email: email.required(),
  password: password.required(),
});

// Admin creates a user
const usersSchema = Joi.object({
  firstName: firstName.required(),
  lastName: lastName.required(),
  email: email.required(),
  password: password.required(),
  roleId: roleId.default(3),
  profilePhoto: Joi.string().allow(null).optional(),
  blocked: blocked.default(false),
});

// Partial update; roleId/blocked are additionally restricted to admins in the controller
// Changing the own email or password additionally requires the current password (checked in the controller)
export const usersUpdateSchema = Joi.object({
  firstName,
  lastName,
  email,
  password,
  currentPassword: Joi.string().max(1024).messages({
    "string.base": "Current password must be a string",
    "string.empty": "Current password is required",
  }),
  roleId,
  blocked,
}).or("firstName", "lastName", "email", "password", "roleId", "blocked");

export default usersSchema;
