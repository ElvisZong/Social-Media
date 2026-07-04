/*
* Author: Htin Kyaw
* Description: This module provides functions to interact with the likes table in the database.
* It includes functions to create, read, update, and delete likes.
*/

import { getDatabase } from "./database.js";

/* Add a like to an article
 * @param {number} userId - User ID
 * @param {number} articleId - Article ID
* @returns {Promise<Object>} Like record with likesCount
*/

export async function likeArticle(userId, articleId) {
    const db = await getDatabase();

    // Check if the like already exists
    const existing = await hasUserLikedArticle(userId, articleId);

    if (existing) {
      throw new Error("User has already liked this article");
    }

    await db.run(
        `INSERT INTO likes (user_id, article_id) VALUES (?, ?)`,
        [userId, articleId]
    );

    const likesCount = await getLikesCount(articleId);

    return {
        userId,
        articleId,
        liked: true,
        likesCount
    };
  
}


/*
 * Remove a like from an article
 * @param {number} userId - User ID
 * @param {number} articleId - Article ID
 * @returns {Promise<Object>} Result with likesCount
 */
export async function unlikeArticle(userId, articleId) {
  const db = await getDatabase();

  const result = await db.run(
    `DELETE FROM likes WHERE user_id = ? AND article_id = ?`,
    [userId, articleId]
  );

  if (result.changes === 0) {
    throw new Error("Like not found");
  }

  const likesCount = await getLikesCount(articleId);

  return {
    userId,
    articleId,
    liked: false,
    likesCount
  };
}

/*
 * Check if a user has liked an article
 * @param {number} userId - User ID
 * @param {number} articleId - Article ID
 * @returns {Promise<boolean>} True if user has liked the article
 */
export async function hasUserLikedArticle(userId, articleId) {
  const db = await getDatabase();

  const result = await db.get(
    `SELECT 1 FROM likes WHERE user_id = ? AND article_id = ?`,
    [userId, articleId]
  );

  return result !== undefined;
}

/*
 * Get the total number of likes by article ID
 * @param {number} articleId - Article ID
 * @returns {Promise<number>} Number of likes
 */
export async function getLikesCount(articleId) {
  const db = await getDatabase();

  const result = await db.get(
    `SELECT COUNT(*) as count FROM likes WHERE article_id = ?`,
    [articleId]
  );

  return result.count;
}


/*
 * Get all users who liked an article
 * @param {number} articleId - Article ID
 * @returns {Promise<Array>} Array of user objects
 */
export async function getUsersWhoLikedArticle(articleId) {
  const db = await getDatabase();

  return await db.all(
    `SELECT u.id,
      u.username,
      u.name,
      img.url as avatarUrl,
      l.created_at as likedAt
     FROM likes l
     INNER JOIN users u ON l.user_id = u.id
	 INNER JOIN images img ON img.id = u.avatar_image_id
	 WHERE l.article_id = ?
     ORDER BY l.created_at DESC`,
    [articleId]
  );
}


/*
 * Get all articles liked by a user
 * @param {number} userId - User ID
 * @returns {Promise<Array>} Array of article IDs
 */
export async function getArticlesLikedByUser(userId) {
  const db = await getDatabase();

  const results = await db.all(
    `SELECT article_id FROM likes WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );

  return results.map((row) => row.article_id);
}
