/*
* Author: Htin Kyaw
* Description: Authentication utilities for password hashing and JWT token management
*/

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


const SALT_ROUNDS = 10;

//your-secret-key-change-in-production
const JWT_SECRET = process.env.JWT_SECRET || "BlogSpaceSecretKey";

// Token expires in 24 hours
const JWT_EXPIRES_IN = "24h";

/*
 * Hash a plain text password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}


/*
 * Compare a plain text password with a hashed password
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} True if passwords match
 */
export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}


/*
 * Generate a JWT token for a user information
 * @param {Object} user - User object with at least id, username, and isAdmin
 * @returns {string} JWT token
 */
export function generateToken(user) {
  const payload = {
    id: user.id,
    username: user.username,
    isAdmin: user.is_admin || user.isAdmin || false
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}



/*
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded token payload or null if invalid
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}