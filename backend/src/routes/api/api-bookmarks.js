/*
 * Author: Elvis Zong
 * bookmark api
 */

import express from "express";
import * as bookmarkDao from "../../data/bookmarks-dao.js";
import { authenticate, optionalAuth } from "../../middleware/auth.js";

const router = express.Router();

// POST /api/articles/:id/bookmarks/users/:userId
router.post("/:articleId/bookmarks/users/:userId", authenticate, async (req, res) => {
  const { articleId, userId } = req.params;
  try {
    const result = await bookmarkDao.addBookmark(parseInt(userId), parseInt(articleId));
    return res.status(201).json(result);
  } catch (e) {
    return res.status(500).json({ error: "ServerError", message: "Failed to bookmark" });
  }
});

// DELETE /api/articles/:id/bookmarks/users/:userId
router.delete("/:articleId/bookmarks/users/:userId", authenticate, async (req, res) => {
  const { articleId, userId } = req.params;
  try {
    await bookmarkDao.removeBookmark(parseInt(userId), parseInt(articleId));
    return res.status(204).send();
  } catch (e) {
    return res.status(404).json({ error: "NotFound", message: "Bookmark not found" });
  }
});

// GET /api/articles/:id/bookmarks
router.get("/bookmarks", authenticate, async (req, res) => {
  try {
    const articles = await bookmarkDao.listBookmarksByUser(req.user.id);
    return res.status(200).json({ articles });
  } catch (e) {
    return res.status(500).json({ error: "ServerError", message: "Failed to list bookmarks" });
  }
});

export default router;
