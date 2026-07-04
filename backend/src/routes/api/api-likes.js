/*
* Author: Htin Kyaw
* Description:  
    - Like API Routes
    - Handles like/unlike operations on articles
*/

import express from "express";
import * as likeDao from "../../data/like-dao.js";
import * as articleDao from "../../data/article-dao.js";
import { authenticate } from "../../middleware/auth.js";

const router = express.Router();

/**
 * POST /api/articles/:articleId/likes
 * Like an article (user only)
 */
router.post("/articles/:articleId/likes", authenticate, async (req, res) => {
  try {
    const { articleId } = req.params;

    // Validate article ID
    if (isNaN(articleId)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Invalid article ID"
      });
    }

    // Check if article exists
    // const article = await articleDao.getArticleById(parseInt(articleId));
    const article = await articleDao.getArticle(parseInt(articleId));

    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }

    try {
      // Try to like the article
      const result = await likeDao.likeArticle(req.user.id, parseInt(articleId));

      return res.status(201).json(result);

    } catch (error) {
      // Check if it's a duplicate like error
      if (error.message === "User has already liked this article") {
        return res.status(409).json({
          error: "ConflictError",
          message: "You have already liked this article"
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Error liking article:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to like article"
    });
  }
});


/*
 * DELETE /api/articles/:articleId/likes/me
 * Unlike an article (current user only)
 */
router.delete("/articles/:articleId/likes/me", authenticate, async (req, res) => {
  try {
    const { articleId } = req.params;

    // Validate article ID
    if (isNaN(articleId)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Invalid article ID"
      });
    }

    // Check if article exists
    const article = await articleDao.getArticle(parseInt(articleId));
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }

    try {
      // Try to unlike the article
      await likeDao.unlikeArticle(req.user.id, parseInt(articleId));

      return res.status(204).send();
    } catch (error) {
      // Check if like doesn't exist
      if (error.message === "Like not found") {
        return res.status(404).json({
          error: "NotFoundError",
          message: "You have not liked this article"
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Error unliking article:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to unlike article"
    });
  }
});

/*
 * GET /api/articles/:articleId/likes/count
 * Get the number of likes for an article
 */
router.get("/articles/:articleId/likes/count", async (req, res) => {
  try {
    const { articleId } = req.params;

    // Validate article ID
    if (isNaN(articleId)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Invalid article ID"
      });
    }

    const count = await likeDao.getLikesCount(parseInt(articleId));

    return res.json({ count });
  } catch (error) {
    console.error("Error fetching likes count:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch likes count"
    });
  }
});

/*
 * GET /articles/:articleId/likes/status
 * Get the like status for an article (user only)
 */
router.get("/articles/:articleId/likes/status", authenticate, async (req, res) => {
  try {
    const { articleId } = req.params;

    // Validate article ID
    if (isNaN(articleId)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Invalid article ID"
      });
    }

    const hasLiked = await likeDao.hasUserLikedArticle(req.user.id, parseInt(articleId));

    return res.json({ liked: hasLiked });
  } catch (error) {
    console.error("Error checking like status:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to check like status"
    });
  }
});

export default router;