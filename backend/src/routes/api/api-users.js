/*
 * Author: Htin Kyaw
 * Description:  User API Routes
 *   - Handles user registration, authentication, profile management, and avatar uploads
 */

import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import * as userDao from "../../data/user-dao.js";
import * as followDao from "../../data/follow-dao.js";
import * as imagesDao from "../../data/images-dao.js";
import { hashPassword, comparePassword, generateToken } from "../../utils/auth.js";
import { authenticate, requireAdmin } from "../../middleware/auth.js";
import {
  userRegistrationSchema,
  userUpdateSchema,
  usernameCheckSchema,
  userIdParamSchema,
  validateBody,
  validateQuery,
  validateParams
} from "../../utils/validation.js";

const router = express.Router();

/**
 * POST /api/users
 * Register a new user
 */
router.post("/", validateBody(userRegistrationSchema), async (req, res) => {
  try {
    const { username, password, confirmPassword, name, dateOfBirth, bio, avatarImageId, avatar } = req.body;

    console.log("Registering user with data:", req.body);

    // Check username availability
    const isAvailable = await userDao.isUsernameAvailable(username);
    if (!isAvailable) {
      return res.status(409).json({
        error: "ConflictError",
        message: "Username is already taken"
      });
    }

    // Create user with avatarUrl support
    const newUser = await userDao.createUser({
      username,
      password,
      name,
      dob: dateOfBirth,
      bio,
      avatarImageId,
      avatarUrl: avatar, // Support direct URL from frontend
      isAdmin: false
    });

    // Set Location header
    res.location(`/api/users/${newUser.id}`);
    res.status(201).json(newUser);

  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to register user"
    });
  }
});

/**
 * Helper function to check username availability
 * Used by both /check-username and /availability endpoints
 */
const checkUsernameAvailability = [
  validateQuery(usernameCheckSchema),
  async (req, res) => {
    try {
      const { username } = req.query;

      const available = await userDao.isUsernameAvailable(username);

      return res.json({ available });
    } catch (error) {
      console.error("Error checking username availability:", error);
      return res.status(500).json({
        error: "ServerError",
        message: "Failed to check username availability"
      });
    }
  }
];

/**
 * GET /api/users/availability
 * Alias endpoint for checking username availability
 */
router.get("/availability", checkUsernameAvailability);

/**
 * GET /api/users/suggested
 * Get suggested users to follow (user only)
 * Returns users not followed by current user, ordered by follower count and view count
 */
router.get("/suggested", authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;

    const suggestedUsers = await userDao.getSuggestedUsers(currentUserId, limit);

    return res.json(suggestedUsers);
  } catch (error) {
    console.error("Error fetching suggested users:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch suggested users"
    });
  }
});

/**
 * GET /api/users/popular
 * Get popular users based on article view counts (user only)
 * Returns users ordered by total article views
 */
router.get("/popular", authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const popularUsers = await userDao.getPopularUsers(currentUserId, limit);

    return res.json(popularUsers);
  } catch (error) {
    console.error("Error fetching popular users:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch popular users"
    });
  }
});

/**
 * GET /api/users/active
 * Get active writers based on latest updates and view counts (user only)
 * Returns users ordered by recent article activity and views
 */
router.get("/active", authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const activeWriters = await userDao.getActiveWriters(currentUserId, limit);

    return res.json(activeWriters);
  } catch (error) {
    console.error("Error fetching active writers:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch active writers"
    });
  }
});

/**
 * PUT /api/users/:id/admin
 * Update user's admin status (admin only)
 */
router.put("/:id/admin", authenticate, requireAdmin, validateParams(userIdParamSchema), async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { isAdmin } = req.body;

    // Validate isAdmin is boolean
    if (typeof isAdmin !== "boolean") {
      return res.status(400).json({
        error: "ValidationError",
        message: "isAdmin must be a boolean value"
      });
    }

    // Check if user exists
    const user = await userDao.getUserById(userId);
    if (!user) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }

    // Prevent self-demotion
    if (userId === req.user.id) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "You cannot modify your own admin status"
      });
    }

    // Update admin status
    const updatedUser = await userDao.updateUserAdmin(userId, isAdmin);

    return res.json(updatedUser);
  } catch (error) {
    console.error("Error updating user admin status:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to update user admin status"
    });
  }
});

/**
 * GET /api/users/me
 * Get user profile (user only)
 * @author Nathan Naylin
 */
router.get("/me", authenticate, async (req, res) => {
  try {
    const id = req.user.id;
    const user = await userDao.getUserById(parseInt(id));
    if (!user) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }
    return res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch user"
    });
  }
});

/**
 * GET /api/users/default-avatars
 * Get all default avatar options
 */
router.get("/default-avatars", async (req, res) => {
  try {
    const defaultAvatars = await imagesDao.getDefaultAvatars();
    return res.json(defaultAvatars);
  } catch (error) {
    console.error("Error fetching default avatars:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch default avatars"
    });
  }
});

/**
 * GET /api/users/:id
 * Get user profile by ID
 */
router.get("/:id", validateParams(userIdParamSchema), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userDao.getUserById(parseInt(id));

    if (!user) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }

    // Add follower and following counts
    const followersCount = await followDao.getFollowerCount(user.id);
    const followingCount = await followDao.getFollowingCount(user.id);

    return res.json({
      ...user,
      followersCount,
      followingCount
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch user"
    });
  }
});

/**
 * PUT /api/users/:id
 * Update user profile (authenticated users only, can only update own profile unless admin)
 */
router.put("/:id", validateParams(userIdParamSchema), authenticate, validateBody(userUpdateSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Authorization check: user can only update their own profile unless admin
    if (req.user.id !== userId && !req.user.isAdmin) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "You can only update your own profile"
      });
    }

    // Check if user exists
    const existingUser = await userDao.getUserById(userId);
    if (!existingUser) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }

    const { username, password, name, dateOfBirth, bio, avatarImageId, avatarUrl } = req.body;

    // If no fields provided, return error
    if (
      !username &&
      !password &&
      !name &&
      !dateOfBirth &&
      bio === undefined &&
      avatarImageId === undefined &&
      avatarUrl === undefined
    ) {
      return res.status(422).json({
        error: "ValidationError",
        message: "No fields to update"
      });
    }

    // If username is being changed, check if it's available
    if (username && username !== existingUser.username) {
      const available = await userDao.isUsernameAvailable(username);
      if (!available) {
        return res.status(422).json({
          error: "ConflictError",
          message: "Username is already taken"
        });
      }
    }

    // Update user
    const updates = {};
    if (username) updates.username = username;
    if (password) updates.password = password;
    if (name) updates.name = name;
    if (dateOfBirth) updates.dob = dateOfBirth;
    if (bio !== undefined) updates.bio = bio;
    if (avatarImageId !== undefined) updates.avatarImageId = avatarImageId;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

    const updatedUser = await userDao.updateUser(userId, updates);

    return res.json(updatedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to update user"
    });
  }
});

/**
 * DELETE /api/users/:id/me
 * Delete user account (user only)
 */
router.delete("/:id/me", validateParams(userIdParamSchema), authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Authorization: user can only delete their own account unless admin
    if (req.user.id !== userId) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "You can only delete your own account"
      });
    }

    // Check if user exists
    const user = await userDao.getUserById(userId);
    if (!user) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }

    // Delete user (cascades to articles and comments)
    await userDao.deleteUser(userId);

    res.status(204).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to delete user"
    });
  }
});

// Helper function to configure multer storage and file filtering
// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "public/uploads/avatars";
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "avatar-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (jpeg, jpg, png, gif)"));
    }
  }
});

/**
 * POST /api/users/:id/avatar
 * Upload or update user avatar (user only)
 */
router.post("/:id/avatar", validateParams(userIdParamSchema), authenticate, upload.single("avatar"), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Authorization: user can only upload avatar for themselves
    if (req.user.id !== userId && !req.user.isAdmin) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "You can only upload avatar for your own account"
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: "ValidationError",
        message: "No file uploaded"
      });
    }

    // Get avatar URL (relative path)
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    // Update user's avatar in database
    await userDao.updateUser(userId, { avatarUrl });

    return res.json({ avatarUrl });
  } catch (error) {
    console.error("Error uploading avatar:", error);

    // Check if it's a multer error
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          error: "FileTooLargeError",
          message: "File size exceeds 5MB limit"
        });
      }
    }

    return res.status(500).json({
      error: "ServerError",
      message: error.message || "Failed to upload avatar"
    });
  }
});

/**
 * GET /api/users
 * List all users with article counts (admin only)
 */
router.get("", authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await userDao.getAllUsersWithArticleCount();
    return res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch users"
    });
  }
});

/**
 * DELETE /api/users/:id
 * Delete any user account (admin only)
 * This is the same as the regular delete user endpoint, but explicitly for admin use
 */
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Check if user exists
    const user = await userDao.getUserById(userId);
    if (!user) {
      return res.status(401).json({
        error: "NotFoundError",
        message: "User not found"
      });
    }

    // Delete user (cascades to articles and comments)
    await userDao.deleteUser(userId);

    return res.sendStatus(204);
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to delete user"
    });
  }
});

export default router;
