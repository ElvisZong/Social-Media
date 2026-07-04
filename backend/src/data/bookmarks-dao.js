/**
 * Author: ElvisZong
 * Data Access Object for Bookmarks
 */

import { getDatabase } from "./database.js";

export async function addBookmark(userId, articleId) {
  const db = await getDatabase();
  await db.run(`INSERT OR IGNORE INTO bookmarks (user_id, article_id) VALUES (?, ?)`, [
    userId,
    articleId
  ]);
  return { userId, articleId, bookmarked: true };
}

export async function removeBookmark(userId, articleId) {
  const db = await getDatabase();
  const res = await db.run(`DELETE FROM bookmarks WHERE user_id = ? AND article_id = ?`, [
    userId,
    articleId
  ]);
  if (res.changes === 0) {
    throw new Error("Bookmark not found");
  }
  return { userId, articleId, bookmarked: false };
}

export async function listBookmarksByUser(userId) {
  const db = await getDatabase();
  const rows = await db.all(
    `SELECT 
    a.id,
    a.title,
    a.content_html,
    a.created_at,
    a.updated_at,
    a.author_id,
    u.username AS author_username,
    u.name AS author_name,
    ui.id AS author_avatar_id,
    ui.url AS author_avatar_url,
    hi.id AS header_image_id,
    hi.url AS header_image_url
FROM articles AS a
INNER JOIN bookmarks AS b ON b.article_id = a.id
INNER JOIN users AS u ON a.author_id = u.id
LEFT JOIN images AS ui ON u.avatar_image_id = ui.id
LEFT JOIN images AS hi ON a.header_image_id = hi.id
WHERE b.user_id = ?
ORDER BY b.created_at DESC
`,
    [userId]
  );

  return rows.map((article) => ({
    id: article.id,
    title: article.title,
    content: article.content_html,
    contentPreview: makeContentPreview(article.content_html),
    headerImageId: article.header_image_id,
    headerImageUrl: article.header_image_url,
    createdAt: article.created_at,
    updatedAt: article.updated_at,
    Bookmarked: true,
    author: {
      id: article.author_id,
      username: article.author_username,
      name: article.author_name,
      avatarId: article.author_avatar_id,
      avatarUrl: article.author_avatar_url
    }
  }));
}

const makeContentPreview = (content, maxLength = 200) => {
  // 1. Add ". " between closing and opening tags to separate sections
  let text = content.replace(/><(?!\/?br)/g, ">. <");

  // 2. Remove all remaining HTML tags
  text = text.replace(/<[^>]+>/g, "");

  // 3. Decode common HTML entities
  text = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 4. Clean up repeated punctuation/spaces
  text = text
    .replace(/\.{2,}/g, ".") // collapse multiple dots
    .replace(/\s*\.\s*/g, ". ") // ensure single space after dot
    .replace(/\s+/g, " ") // collapse spaces
    .trim();

  // 5. Truncate cleanly
  if (text.length > maxLength) {
    let truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(" ");
    // If the nearest space is not too far back (within the last 40% of the preview), cut there to avoid splitting a word.
    if (lastSpace > maxLength * 0.6) truncated = truncated.slice(0, lastSpace);
    text = truncated + "...";
  }

  return text;
};
