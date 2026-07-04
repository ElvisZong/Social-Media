/*
* Author: Htin Kyaw
* Description: This module provides follow/unfollow functionalities.
*/

import express from "express";
import { authenticate } from "../../middleware/auth.js";
import * as followDao from "../../data/follow-dao.js";
import * as userDao from "../../data/user-dao.js";
import { followParamsSchema, userFollowsParamsSchema, validateParams } from "../../utils/validation.js";

const router = express.Router();

/**
 * POST /api/users/:userId/follows/users/:followeeId
 * Follow a user (user only)
 * Returns 200 OK with follow info on success
 * Returns 403 Forbidden if trying to follow as another user
 * Returns 422 Unprocessable Content if follow action fails
 */
router.post("/users/:userId/follows/users/:followeeId", validateParams(followParamsSchema), authenticate, async (req, res) => {

  const { userId, followeeId } = req.params;

  if (parseInt(userId) !== req.user.id && !req.user.isAdmin) {
    return res.status(403).json({ 
        error: "Forbidden", 
        message: "Cannot follow as another user" });
  }

  try {
    const result = await followDao.follow(parseInt(userId), parseInt(followeeId));
    return res.status(200).json(result);

  } catch (e) {
    return res.status(422).json({ 
        error: "UnprocessableContent", 
        message: e.message 
    });
  }
});

/**
 * DELETE /api/users/:userId/follows/users/:followeeId
 * Unfollow a user (user only)
 * Returns 204 No Content on success
 * Returns 403 Forbidden if trying to unfollow as another user
 * Returns 404 Not Found if the follow relationship does not exist
 */
router.delete("/users/:userId/follows/users/:followeeId", validateParams(followParamsSchema), authenticate, async (req, res) => {

  const { userId, followeeId } = req.params;

  if (parseInt(userId) !== req.user.id && !req.user.isAdmin) {
    return res.status(403).json({ 
        error: "Forbidden", 
        message: "Cannot unfollow as another user" 
    });
  }

  try {
    await followDao.unfollow(parseInt(userId), parseInt(followeeId));
    return res.status(204).json(
      {
        message: "Unfollowed successfully"
      }
    )

  } catch (e) {
    return res.status(404).json({ 
        error: "NotFound", 
        message: "Follow not found" 
    });
  }
});


/**
 * GET /api/users/:userId/followers
 * Get a list of followers for a user (user only)
 * Returns 200 OK with an array of followers
 * Returns 400 Bad Request if user ID is invalid
 * Returns 404 Not Found if user does not exist
 * Returns 500 Internal Server Error for database issues
 */
router.get("/users/:userId/followers", validateParams(userFollowsParamsSchema), authenticate, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    // Check if user exists
    const user = await userDao.getUserById(userId);
    if (!user) {
      return res.status(404).json({ 
        error: "NotFound", 
        message: "User not found" 
      });
    }

    const list = await followDao.listFollowers(userId);
    
    return res.status(200).json({ followers: list });
    
  } catch (e) {
    console.error("Error listing followers:", e);
    return res.status(500).json({ 
      error: "ServerError", 
      message: "Failed to list followers" 
    });
  }
});

/**
 * GET /api/users/:userId/followees
 * Get a list of followees for a user (user only)
 * Returns 200 OK with an array of followees
 * Returns 400 Bad Request if user ID is invalid
 * Returns 404 Not Found if user does not exist
 * Returns 500 Internal Server Error for database issues
 */
router.get("/users/:userId/followees", validateParams(userFollowsParamsSchema), authenticate, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    // Check if user exists
    const user = await userDao.getUserById(userId);
    if (!user) {
      return res.status(404).json({ 
        error: "NotFound", 
        message: "User not found" 
      });
    }

    const list = await followDao.listFollowees(userId);

    return res.status(200).json({ followees: list });
  } catch (e) {
    console.error("Error listing followees:", e);
    return res.status(500).json({ 
        error: "ServerError", 
        message: "Failed to list followees" 
    });
  }
});

export default router;