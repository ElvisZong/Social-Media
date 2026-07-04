/*
* Author: Htin Kyaw
* Description: Authentication and Authorization Middleware
*/

import { verifyToken } from "../utils/auth.js";

/**
 * Middleware to authenticate requests using JWT token
 * Checks for token in Authorization header or cookies
 * Attaches user info to req.user if authenticated
 */
export function authenticate(req, res, next) {
  // Try to get token from Authorization header
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  // If not in header, try to get from cookie
  if (!token && req.cookies.token) {
    token = req.cookies.token;
  }

  // If no token found, return 401
  if (!token) {
    return res.status(401).json({ error: "Unauthorized", message: "Authentication required" });
  }

  // Verify token
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Unauthorized", message: "Invalid or expired token" });
  }

  // Attach user info to request
  req.user = decoded;
  next();
}


/**
 * Middleware to check if authenticated user is an admin
 * Must be used after authenticate middleware
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized", message: "Authentication required" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "Forbidden", message: "Admin access required" });
  }

  next();
}


/**
 * Optional authentication middleware
 * Attaches user info if token is present, but doesn't require it
 * Useful for endpoints that behave differently for logged-in vs logged-out users
 */
export function optionalAuth(req, res, next) {
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  if (!token && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
    }
  }

  next();
}
