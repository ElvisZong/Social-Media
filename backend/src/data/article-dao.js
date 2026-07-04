import { getDatabase } from "./database.js";
import { getImage } from "./images-dao.js";
import { updateDatabase } from "./util.js";
import yup from "yup";

/**
 * Add conditional filtering query to original query
 * @author Nathan Naylin
 */
const addFilterConditionsToQuery = (options = {}, query, params = []) => {
  const { search, authorId } = options;
  const conditions = [];
  // Filter by search term (case-insensitive)
  // title, content, username
  if (search) {
    conditions.push("(a.title LIKE ? OR a.content_html LIKE ? OR u.username LIKE ? OR u.name LIKE ?)");
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }
  // Filter by author ID
  if (authorId) {
    conditions.push("a.author_id = ?");
    params.push(authorId);
  }
  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  return { filteredQuery: query, params };
};

/**
 * Make content preview from content HTML.
 * Content preview should not contain HTML tags.
 * @author Nathan Naylin
 */
const makeContentPreview = (content, maxLength = 200) => {
  // 1. Add ". " between closing and opening tags to separate sections
  let text = content.replace(/><(?!\/?br)/g, '>. <');

  // 2. Remove all remaining HTML tags
  text = text.replace(/<[^>]+>/g, '');

  // 3. Decode common HTML entities
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 4. Clean up repeated punctuation/spaces
  text = text
    .replace(/\.{2,}/g, '.')  // collapse multiple dots
    .replace(/\s*\.\s*/g, '. ') // ensure single space after dot
    .replace(/\s+/g, ' ') // collapse spaces
    .trim();

  // 5. Truncate cleanly
  if (text.length > maxLength) {
    let truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    // If the nearest space is not too far back (within the last 40% of the preview), cut there to avoid splitting a word.
    if (lastSpace > maxLength * 0.6) truncated = truncated.slice(0, lastSpace);
    text = truncated + '...';
  }

  return text;
}

/**
 * Map article data to object
 * @author Nathan Naylin
 */
const mapArticleDAO = (article) => {
  return {
    id: article.id,
    title: article.title,
    content: article.content_html,
    contentPreview: makeContentPreview(article.content_html),
    headerImageId: article.header_image_id,
    headerImageUrl: article.header_image_url,
    createdAt: article.created_at,
    updatedAt: article.updated_at,
    viewCount: article.view_count ?? 0,
    likesCount: article.likes_count || 0,
    isBookmarked: article.isBookmarked,
    isLiked: article.isLiked,
    author: {
      id: article.author_id,
      username: article.author_username,
      name: article.author_name,
      avatartId: article.author_avatar_id,
      avatarUrl: article.author_avatar_url,
      isFollowing: article.isFollowing,
    }
  };
};

/**
 * Get article query
 * @author Nathan Naylin
 */
const getArticleQuery = `
  SELECT 
    a.*,
    hi.id AS header_image_id,
    hi.url AS header_image_url,
    u.username AS author_username,
    u.name AS author_name,
    ui.id AS author_avatar_id,
    ui.url AS author_avatar_url,
    COUNT(DISTINCT l.user_id) AS likes_count
  FROM articles AS a
  INNER JOIN users AS u ON a.author_id = u.id
  LEFT JOIN images AS ui ON u.avatar_image_id = ui.id
  LEFT JOIN images AS hi ON a.header_image_id = hi.id
  LEFT JOIN likes AS l ON l.article_id = a.id
`;

/**
 * Get article query when logged in
 * @author Nathan Naylin
 */
const getArticleQueryLoggedIn = `
  SELECT 
    a.*,
    hi.id AS header_image_id,
    hi.url AS header_image_url,
    u.username AS author_username,
    u.name AS author_name,
    ui.id AS author_avatar_id,
    ui.url AS author_avatar_url,
    COUNT(DISTINCT l.user_id) AS likes_count,
    CASE WHEN b.article_id IS NOT NULL THEN 1 ELSE 0 END AS isBookmarked,
    CASE WHEN f.follower_user_id IS NOT NULL THEN 1 ELSE 0 END AS isFollowing,
    CASE WHEN ul.article_id IS NOT NULL THEN 1 ELSE 0 END AS isLiked
  FROM articles AS a
  INNER JOIN users AS u ON a.author_id = u.id
  LEFT JOIN images AS ui ON u.avatar_image_id = ui.id
  LEFT JOIN images AS hi ON a.header_image_id = hi.id
  LEFT JOIN likes AS l ON l.article_id = a.id
  LEFT JOIN bookmarks AS b ON b.article_id = a.id AND b.user_id = ?
  LEFT JOIN follows AS f ON f.follower_user_id = ? AND f.followee_user_id = u.id
  LEFT JOIN likes AS ul ON ul.article_id = a.id AND ul.user_id = ?
`;

/**
 * List articles
 * @author Nathan Naylin
 */
export const listArticles = async (options = {}, userId, onlyFollowing = false) => {
  const db = await getDatabase();
  const { sortBy = "date", sortOrder = "desc", page, pageSize } = options;

  let params = []
  let query = getArticleQuery;
  if (userId) {
    query = getArticleQueryLoggedIn;
    params.push(userId, userId, userId); // Add 3 userId as params for bookmarks, follows and likes table join
    if (onlyFollowing) {
      query += `INNER JOIN follows AS fo ON fo.follower_user_id = ? AND fo.followee_user_id = a.author_id`;
      params.push(userId); // Add 1 userId as params for follows
    }
  }
  // Filtering
  const filtered = addFilterConditionsToQuery(options, query, params);
  params = filtered.params;
  query = filtered.filteredQuery;
  query += " GROUP BY a.id";
  // Sorting
  const sortMap = {
    title: "a.title",
    username: "u.username",
    date: "a.created_at",
    likes: "likes_count",
    views: "a.view_count"
  };
  const sortField = sortMap[sortBy] || sortMap.date;
  const order = sortOrder.toLowerCase() === "asc" ? "ASC" : "DESC";
  query += ` ORDER BY ${sortField} ${order}`;
  // Pagination
  if (page && pageSize) {
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);
  }

  const articles = await db.all(query, params);
  return articles.map((a) => mapArticleDAO(a));
};

/**
 * Get articles count
 * @author Nathan Naylin
 */
export async function getArticlesCount(options = {}, userId, onlyFollowing = false) {
  const db = await getDatabase();
  let params = []
  let query = `
    SELECT COUNT(DISTINCT a.id) AS count
    FROM articles AS a
    INNER JOIN users AS u ON a.author_id = u.id
  `;
  if (userId && onlyFollowing) {
    query += `INNER JOIN follows AS fo ON fo.follower_user_id = ? AND fo.followee_user_id = a.author_id`;
    params.push(userId); // Add 1 userId as params for follows
  }
  const filtered = addFilterConditionsToQuery(options, query, params);
  params = filtered.params;
  query = filtered.filteredQuery;
  const result = await db.get(query, params);
  return result.count;
}

/**
 * Get article
 * @author Nathan Naylin
 */
export const getArticle = async (id, userId) => {
  const db = await getDatabase();
  let params = [];
  let query = getArticleQuery;
  if (userId) query = getArticleQueryLoggedIn;
  if (userId) params.push(userId, userId, userId); // Add 2 userId as params for bookmarks, follows and likes table join
  params.push(id);
  query += " WHERE a.id = ?";
  query += " GROUP BY a.id";
  const article = await db.get(query, params);
  if (!article) return null;
  return mapArticleDAO(article);
};

/**
 * Add article
 * @author Nathan Naylin
 */
export const addArticle = async (authorId, data) => {
  const addArticleScheme = yup
    .object({
      title: yup.string().min(3).required(),
      contentHTML: yup.string().min(1).required(),
      headerImageId: yup.number().required()
    })
    .required();
  const parsedArticle = addArticleScheme.validateSync(data, {
    abortEarly: false,
    stripUnknown: true
  });

  const headerImage = await getImage(parsedArticle.headerImageId);
  if (!headerImage) throw new Error("Header image does not exist");

  const db = await getDatabase();
  const dbResult = await db.run(
    `
      INSERT INTO articles (author_id, title, content_html, header_image_id) 
      VALUES (?, ?, ?, ?)
    `,
    authorId,
    parsedArticle.title,
    parsedArticle.contentHTML,
    parsedArticle.headerImageId
  );
  if (dbResult.changes <= 0) throw Error("Failed to create article");
};

/**
 * Update article
 * @author Nathan Naylin
 */
export const updateArticle = async (id, updateData) => {
  const updateArticleSchema = yup
    .object({
      title: yup.string().min(3).optional(),
      contentHTML: yup.string().min(1).optional(),
      headerImageId: yup.number().optional()
    })
    .required();
  const parsedArticle = updateArticleSchema.validateSync(updateData, {
    abortEarly: false,
    stripUnknown: true
  });

  if (parsedArticle.headerImageId) {
    const headerImage = await getImage(parsedArticle.headerImageId);
    if (!headerImage) throw new Error("Header image does not exist");
  }

  const toUpdateArticle = {
    title: parsedArticle.title,
    content_html: parsedArticle.contentHTML,
    header_image_id: parsedArticle.headerImageId,
    updated_at: "CURRENT_TIMESTAMP"
  };

  const db = await getDatabase();
  const dbResult = await updateDatabase(db, "articles", toUpdateArticle, id);
  if (dbResult.changes <= 0) throw new Error("Failed to update article");
};

/**
 * Delete article
 * @author Nathan Naylin
 */
export const deleteArticle = async (id) => {
  const db = await getDatabase();
  const dbResult = await db.run(`DELETE FROM articles WHERE id = ?`, id);
  if (dbResult.changes <= 0) throw new Error("Failed to delete article");
};

/**
 * Increment article view count
 * @author Nathan Naylin
 */
export const incrementViewCount = async (id) => {
  const db = await getDatabase();
  await db.run(
    `
    UPDATE articles 
    SET 
      view_count = COALESCE(view_count, 0) + 1, 
      updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
    `,
    [id]
  );
  const article = await db.get(`SELECT view_count FROM articles WHERE id = ?`, [id]);
  return article?.view_count ?? 0;
};
