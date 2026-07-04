import express from "express";
import {
  addArticle,
  deleteArticle,
  getArticle,
  getArticlesCount,
  incrementViewCount,
  listArticles,
  updateArticle
} from "../../data/article-dao.js";
import { authenticate, optionalAuth } from "../../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/articles?search={searchText}&authorId={authorId}&sortBy=title&sortOrder=asc&page=1&pageSize=6&onlyFollowing=false
 * List/search/sort articles with optional filters
 * sortBy: title | username | date | likes | views
 * sortOrder: asc | desc
 * @author Nathan Naylin
 */
router.get("", optionalAuth, async (req, res) => {
  try {
    const { search, authorId, sortBy, sortOrder, page, pageSize, onlyFollowing } = req.query;

    const options = {};
    if (search) options.search = search;
    if (authorId) options.authorId = parseInt(authorId);
    if (sortBy) options.sortBy = sortBy;
    if (sortOrder) options.sortOrder = sortOrder;
    if (page) options.page = parseInt(page);
    if (pageSize) options.pageSize = parseInt(pageSize);

    const articles = await listArticles(options, req.user?.id, onlyFollowing);
    const totalCount = await getArticlesCount(options, req.user?.id, onlyFollowing);

    return res.json({
      articles,
      totalCount,
      page: options.page || 1,
      pageSize: options.pageSize || articles.length
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch articles"
    });
  }
});

/**
 * GET /api/articles/:id
 * Get a single article by ID
 * @author Nathan Naylin
 */
router.get("/:id", optionalAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const article = await getArticle(parseInt(id), req.user?.id);
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }
    return res.json(article);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to fetch article"
    });
  }
});

/**
 * POST /api/articles
 * Create a new article
 * @author Nathan Naylin
 */
router.post("", authenticate, async (req, res) => {
  const userId = req.user.id;
  const { title, contentHTML, headerImageId } = req.body;
  try {
    await addArticle(userId, { title, contentHTML, headerImageId });
    return res.sendStatus(201);
  } catch (error) {
    console.error(error);
    if (error.errors || error.message === "Header image does not exist") {
      return res.status(422).json({
        error: "ValidationError",
        message: error.errors || error.message
      });
    }
    return res.status(500).json({
      error: "ServerError",
      message: error.errors || error.message
    });
  }
});

/**
 * PUT /api/articles/:id
 * Update an article (author only)
 * @author Nathan Naylin
 */
router.patch("/:id", authenticate, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const article = await getArticle(id);
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }
    // Only the author can update the article
    if (article.author.id !== userId) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "Only valid author can edit article"
      });
    }
    await updateArticle(parseInt(id), req.body);
    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    console.error(error);
    if (error.errors || error.message === "Header image does not exist") {
      return res.status(422).json({
        error: "ValidationError",
        message: error.errors || error.message
      });
    }
    return res.status(500).json({
      error: "ServerError",
      message: error.errors || error.message
    });
  }
});

/**
 * DELETE /api/articles/:id
 * Delete an article (author only)
 * @author Nathan Naylin
 */
router.delete("/:id", authenticate, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const article = await getArticle(id);
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }
    // Only the author can update the article
    if (article.author.id !== userId) {
      return res.status(403).json({
        error: "ForbiddenError",
        message: "Only valid author can edit article"
      });
    }
    await deleteArticle(parseInt(id));
    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "ServerError",
      message: error.message
    });
  }
});

/**
 * PATCH /api/articles/:id/view
 * Increment article view count (user only)
 * @author Nathan Naylin
 */
router.patch("/:id/view", authenticate, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const article = await getArticle(id);
    if (!article) {
      return res.status(404).json({
        error: "NotFoundError",
        message: "Article not found"
      });
    }
    // If author himself, no need to update viewCount
    if (article.author.id == userId) {
      return res.json({ viewCount: article.viewCount });
    }
    const viewCount = await incrementViewCount(parseInt(id));
    return res.json({ viewCount });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to increment article view count"
    });
  }
});

export default router;
