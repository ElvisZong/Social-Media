/**
 * Author: Elvis Zong
 * Comment API Routes
 * Handles CRUD operations for comments, including nested/threaded comments
 */

import express from "express";
import * as commentDao from "../../data/comment-dao.js";
import { getArticle } from "../../data/article-dao.js";
import { authenticate } from "../../middleware/auth.js";
const router = express.Router();

/**
 * GET /api/articles/:articleId/comments
 * Get all comments for an article (nested structure)
 */
router.get("/articles/:id/comments", async (req, res) => {
  const { id } = req.params;
  try {
    const article = await getArticle(parseInt(id));
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }
    const comments = await commentDao.getNestedCommnetsByArticleId(parseInt(id));
    return res.status(200).json(comments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch article"
    });
  }
});

/**
 * POST /api/articles/:articleId/comments
 * Create a new comment on an article (or reply to a comment) (user only)
 */
router.post("/articles/:articleId/comments", authenticate, async (req, res) => {
  try {
    const { articleId } = req.params;
    const { content, parentCommentId } = req.body;

    // Validation
    if (!content || content.trim().length === 0) {
      return res.status(422).json({
        error: "ValidationError",
        message: "Comment cannot be empty"
      });
    }

    //If article exists

    const article = await getArticle(articleId);
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }

    // If parent comment ID provided, verify it exists and belongs to this article

    if (parentCommentId) {
      const parentComment = await commentDao.getCommentbyId(parentCommentId);

      if (!parentComment) {
        return res.status(422).json({
          error: "NotFoundError",
          message: "Parent comment not found"
        });
      }

      if (parentComment.articleId !== parseInt(articleId)) {
        return res.status(422).json({
          error: "ValidationError",
          message: "Parent comment does not belong to this article"
        });
      }
    }

    //create comment
    const newComment = await commentDao.createComment({
      articleId: parseInt(articleId),
      userId: req.user.id,
      parentId: parentCommentId ? parseInt(parentCommentId) : null,
      content: content.trim()
    });

    return res.status(201).json(newComment);
  } catch (error) {
    console.error("Error creating comment:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to create comment"
    });
  }
});

/**
 * DELETE /api/comments/:commentId
 * Delete a comment (author of comment or author of article can delete) (author only)
 */
router.delete("/comments/:commentId", authenticate, async (req, res) => {
  try {
    const { commentId } = req.params;

    // Check if comment exists
    const comment = await commentDao.getCommentbyId(parseInt(commentId));

    if (!comment) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Comment not found"
      });
    }

    // Get the article to check if user is the article author
    const article = await getArticle(comment.articleId);

    // Authorization: user must be comment author OR article author OR admin

    //TODO: CHANGE CODE
    const isCommentAuthor = comment.author.id === req.user.id;

    //todo: change code
    const isArticleAuthor = article && article.author.id === req.user.id;
    //todo: authenticate
    const isAdmin = req.user.isAdmin;

    if (!isCommentAuthor && !isArticleAuthor && !isAdmin) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "You can only delete your own comments or comments on your articles"
      });
    }

    // Delete comment (cascades to all replies)
    await commentDao.deleteComment(parseInt(commentId));

    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to delete comment"
    });
  }
});

export default router;
