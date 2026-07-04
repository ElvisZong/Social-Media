/**
 * Author：Elvis Zong
 * Data Access Object for Comments
 * Handles all database operations related to comments, including nested/threaded comments
 */

import { getDatabase } from "./database.js";

//create a new comment
export async function createComment(commentData) {
  const db = await getDatabase();
  const { articleId, userId, parentId, content } = commentData;

  const result = await db.run(
    `INSERT INTO comments (article_id, user_id, parent_id, content)
     VALUES (?, ?, ?, ?)`,
    [articleId, userId, parentId || null, content]
  );

  return await getCommentbyId(result.lastID);
}

//get a comment by id with user's information
export async function getCommentbyId(id) {
  const db = await getDatabase();
  const comment = await db.get(
    `SELECT 
      c.*,
      u.username as authorUsername,
      u.name as authorName,
      COALESCE(u.avatar_url, i.url) as authorAvatar
     FROM comments c
     LEFT JOIN users u ON c.user_id = u.id
     LEFT JOIN images i ON u.avatar_image_id = i.id
     WHERE c.id = ?`,
    [id]
  );

  if (!comment) return null;

  return {
    id: comment.id,
    articleId: comment.article_id,
    parentId: comment.parent_id,
    content: comment.content,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at,
    author: {
      id: comment.user_id,
      username: comment.authorUsername,
      name: comment.authorName,
      avatarUrl: comment.authorAvatar
    }
  };
}

//get all comments of a article
export async function getCommentsByArticleId(articleId) {
  const db = await getDatabase();
  const comments = await db.all(
    `SELECT 
      c.*,
      u.username as authorUsername,
      u.name as authorName,
      COALESCE(u.avatar_url, i.url) as authorAvatar,
      u.is_admin as isAdmin
     FROM comments c
     INNER JOIN users u ON c.user_id = u.id
     LEFT JOIN images i ON u.avatar_image_id = i.id
     WHERE c.article_id = ?
     ORDER BY c.created_at DESC`,
    [articleId]
  );
  return comments.map((comment) => ({
    id: comment.id,
    articleId: comment.article_id,
    parentId: comment.parent_id,
    content: comment.content,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at,
    user: {
      id: comment.user_id,
      username: comment.authorUsername,
      name: comment.authorName,
      avatarUrl: comment.authorAvatar,
      isAdmin: comment.isAdmin
    }
  }));
}

//Get comments for an article organized in nested/threaded structure
export async function getNestedCommnetsByArticleId(articleId) {
  const comments = await getCommentsByArticleId(articleId);

  // Create a map for quick lookup
  const commentMap = new Map();
  const topLevelComments = [];

  // First pass: create comment objects with empty replies array
  comments.forEach((comment) => {
    commentMap.set(comment.id, { ...comment, replies: [] });
  });

  // Second pass: organize into nested structure
  comments.forEach((comment) => {
    const commentWithReplies = commentMap.get(comment.id);

    if (comment.parentId === null) {
      // Top-level comment
      topLevelComments.push(commentWithReplies);
    } else {
      // Reply to another comment
      const parent = commentMap.get(comment.parentId);
      if (parent) {
        parent.replies.push(commentWithReplies);
      } else {
        // Parent not found (data inconsistency), treat as top-level
        topLevelComments.push(commentWithReplies);
      }
    }
  });

  return topLevelComments;
}

//delete comment by id
export async function deleteComment(id) {
  const db = await getDatabase();

  // Get all descendant comment IDs recursively
  const descendantIds = await getAllDescendantCommentIds(id);

  // Delete all descendants and the comment itself
  const allIds = [id, ...descendantIds];

  if (allIds.length > 0) {
    const placeholders = allIds.map(() => "?").join(",");
    await db.run(`DELETE FROM comments WHERE id IN (${placeholders})`, allIds);
  }

  return true;
}

//get all child comments by id
async function getAllDescendantCommentIds(parentId) {
  const db = await getDatabase();
  const children = await db.all("SELECT id FROM comments WHERE parent_id = ?", [parentId]);

  let descendants = [];

  for (const child of children) {
    descendants.push(child.id);
    // Recursively get descendants of this child
    const childDescendants = await getAllDescendantCommentIds(child.id);
    descendants = descendants.concat(childDescendants);
  }

  return descendants;
}

//get article by comment id
export async function getArticleIdByCommentId(commentId) {
  const db = await getDatabase();
  const result = await db.get("SELECT article_id FROM comments WHERE id = ?", [commentId]);
  return result ? result.article_id : null;
}

//check if is comment authur
export async function isCommentAuthor(commentId, userId) {
  const db = await getDatabase();
  const result = await db.get("SELECT user_id FROM comments WHERE id = ?", [commentId]);
  return result && result.user_id === userId;
}
