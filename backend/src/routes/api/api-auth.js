/*
* Author: Htin Kyaw
* Description: Handles user login and logout, Authentication API Routes
*/

import express from "express";
import * as userDao from "../../data/user-dao.js";
import { comparePassword, generateToken } from "../../utils/auth.js";
import { authenticate } from "../../middleware/auth.js";
import { loginSchema, validateBody } from "../../utils/validation.js";

const router = express.Router();

/**
 * POST /api/login
 * Authenticate user and return JWT token
 */
router.post("/login", validateBody(loginSchema), async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user by username
    const user = await userDao.getUserByUsername(username);
    if (!user) {
      return res.status(401).json({
        error: "NotFound",
        message: "User not found"
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: "UnprocessableContent",
        message: "Wrong password"
      });
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      username: user.username,
      is_admin: user.is_admin
    });

    // Prepare user data (without password)
    const userData = {
      id: user.id,
      username: user.username,
      name: user.name,
      dob: user.dob,
      bio: user.bio,
      avatarUrl: user.avatar_url,
      isAdmin: Boolean(user.is_admin),
      createdAt: user.created_at
    };

    // Set token as HttpOnly cookie (optional, for additional security)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Use HTTPS in production
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Return token and user data in response
    return res.json({
      token,
      expires_in: 24 * 60 * 60,
      user: userData
    });
  } catch (error) {
    console.error("Error during login:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to authenticate user"
    });
  }
});

/**
 * POST /api/logout
 * Log out user by clearing the authentication cookie
 */
// When this router is mounted at "/logout", POST "/" will be the logout endpoint
router.post("/logout", authenticate, (req, res) => {
  try {
    // Clear the token cookie
    res.clearCookie("token");
    return res.sendStatus(204);
  } catch (error) {
    console.error("Error during logout:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to logout"
    });
  }
});

/**
 * GET /api/logout (optional, for convenience)
 * Log out user - same as POST
 */
router.get("/logout", authenticate, (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({
      message: "Logout successful"
    });
  } catch (error) {
    console.error("Error during logout:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to logout"
    });
  }
});

export default router;
