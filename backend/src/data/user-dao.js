/*
* Author: Htin Kyaw
* Description: This module provides functions to interact with the users table in the database.
* It includes functions to create, read, update, and delete users, as well as authenticate them.
*/

// Data Access Object for Users
// Handles all database operations related to users

import { getDatabase } from "./database.js";
import { hashPassword } from "../utils/auth.js";


/*
 * Create a new user
 * @param {Object} userData - User data (username, password, name, dob, bio, avatarImageId, isAdmin)
 * @returns {Promise<Object>} Created user (without password hash)
 */
export async function createUser(userData) {
  const db = await getDatabase();
  const { username, password, name, dob, bio, avatarImageId, avatarUrl, isAdmin } = userData;

  // Hash the password - hashPassword is imported from utils/auth.js
  const passwordHash = await hashPassword(password);

  const result = await db.run(
    `INSERT INTO users (username, password_hash, name, dob, bio, avatar_image_id, avatar_url, is_admin)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [username, passwordHash, name, dob, bio || null, avatarImageId || null, avatarUrl || null, isAdmin ? 1 : 0]
  );

  // Return the created user (without password)
  return await getUserById(result.lastID);
}

/*
 * Find a user by username
 * @param {string} username
 * @returns {Promise<Object|null>} User object or null if not found
 */
export async function getUserByUsername(username) {
  const db = await getDatabase();
  return await db.get("SELECT * FROM users WHERE username = ?", [username]);
}

/*
 * Find a user by ID
 * @param {number} id
 * @returns {Promise<Object|null>} User object (without password) or null
 */
export async function getUserById(id) {
  const db = await getDatabase();
  const user = await db.get(
    `SELECT u.id, u.username, u.name, u.dob, u.bio, u.avatar_image_id, 
            u.is_admin as isAdmin, u.created_at,
            COALESCE(u.avatar_url, i.url) as avatarUrl
     FROM users u
     LEFT JOIN images i ON u.avatar_image_id = i.id
     WHERE u.id = ?`,
    [id]
  );
  return user || null;
}

/*
 * Check if a username is available
 * @param {string} username
 * @returns {Promise<boolean>} True if available, false if taken
 */
export async function isUsernameAvailable(username) {
  const user = await getUserByUsername(username);
  return user === undefined;
}


/*
 * Update user profile
 * @param {number} id - User ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated user
 */
export async function updateUser(id, updates) {
  const db = await getDatabase();
  const { username, password, name, dob, bio, avatarImageId, avatarUrl } = updates;

  // Build UPDATE query based on provided fields
  const fields = [];
  const values = [];

  if (username !== undefined) {
    fields.push("username = ?");
    values.push(username);
  }
  if (password !== undefined) {
    const passwordHash = await hashPassword(password);
    fields.push("password_hash = ?");
    values.push(passwordHash);
  }
  if (name !== undefined) {
    fields.push("name = ?");
    values.push(name);
  }
  if (dob !== undefined) {
    fields.push("dob = ?");
    values.push(dob);
  }
  if (bio !== undefined) {
    fields.push("bio = ?");
    values.push(bio);
  }
  // Allow setting avatar by direct image id
  if (avatarImageId !== undefined) {
    fields.push("avatar_image_id = ?");
    values.push(avatarImageId);
    // Clear avatar_url when using an image from the database
    fields.push("avatar_url = NULL");
  }

  // Store avatar URL directly in avatar_url column
  if (avatarUrl !== undefined) {
    fields.push("avatar_url = ?");
    values.push(avatarUrl);
    // Clear avatar_image_id when using a direct URL
    fields.push("avatar_image_id = NULL");
  }

  if (fields.length === 0) {
    throw new Error("No fields to update");
  }

  values.push(id);

  await db.run(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

  return await getUserById(id);
}

/*
 * Delete a user and all associated content (cascades via foreign keys)
 * @param {number} id - User ID
 * @returns {Promise<boolean>} True if deleted
 */
export async function deleteUser(id) {
  const db = await getDatabase();
  const result = await db.run("DELETE FROM users WHERE id = ?", [id]);
  return result.changes > 0;
}

/*
 * Get all users with article count (for admin interface)
 * @returns {Promise<Array>} Array of users with article counts
 */
export async function getAllUsersWithArticleCount() {
  const db = await getDatabase();
  return await db.all(
    `SELECT 
      u.id,
      u.username,
      u.name,
      u.dob,
      u.bio,
      u.avatar_image_id as avatarImageId,
      COALESCE(u.avatar_url, i.url) as avatarUrl,
      u.is_admin as isAdmin,
      u.created_at as createdAt,
      COUNT(a.id) as articlesCount
     FROM users u
     LEFT JOIN articles a ON a.author_id = u.id
     LEFT JOIN images i ON u.avatar_image_id = i.id
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  );
}

/**
 * Authenticate user with username and password
 * @param {string} username
 * @param {string} passwordHash - Hashed password from database
 * @returns {Promise<Object|null>} User object (without password) if authenticated
 */
export async function authenticateUser(username, password){
  
  const user = await getUserByUsername(username);
  if (!user) {
    return null;
  }

  //compare provided password with stored hash
  const isPasswordValid = await comparePassword(password, user.password_hash);
  if (!isPasswordValid) {
    return null;
  }

  // Return user without password hash
  const { password_hash, ...userWithoutPassword } = user;
  userWithoutPassword.isAdmin = Boolean(user.is_admin);
  return userWithoutPassword;
}

/**
 * Update user's admin status
 * @param {number} id - User ID
 * @param {boolean} isAdmin - New admin status
 * @returns {Promise<Object>} Updated user
 */
export async function updateUserAdmin(id, isAdmin) {
  const db = await getDatabase();
  await db.run(
    "UPDATE users SET is_admin = ? WHERE id = ?",
    [isAdmin ? 1 : 0, id]
  );
  return await getUserById(id);
}

/**
 * Get suggested users for a specific user
 * Returns users not followed by the current user, ordered by follower count and total article views
 * @param {number} currentUserId - ID of the current user
 * @param {number} limit - Maximum number of users to return (default 10)
 * @returns {Promise<Array>} Array of suggested users with follower counts and view counts
 */
export async function getSuggestedUsers(currentUserId, limit = 10) {
  const db = await getDatabase();
  
  return await db.all(
    `SELECT 
      u.id,
      u.username,
      u.name,
      u.bio,
      u.avatar_image_id as avatarImageId,
      COALESCE(u.avatar_url, i.url) as avatarUrl,
      COUNT(DISTINCT f.follower_user_id) as followersCount,
      COUNT(DISTINCT a.id) as articleCount,
      COALESCE(SUM(a.view_count), 0) as totalViews,
      CASE WHEN EXISTS (
        SELECT 1 FROM follows 
        WHERE follower_user_id = ? AND followee_user_id = u.id
      ) THEN 1 ELSE 0 END as isFollowing
     FROM users u
     LEFT JOIN images i ON u.avatar_image_id = i.id
     LEFT JOIN follows f ON f.followee_user_id = u.id
     LEFT JOIN articles a ON a.author_id = u.id
     WHERE u.id != ?
       AND u.id NOT IN (
         SELECT followee_user_id 
         FROM follows 
         WHERE follower_user_id = ?
       )
     GROUP BY u.id
     ORDER BY followersCount DESC, totalViews DESC
     LIMIT ?`,
    [currentUserId, currentUserId, currentUserId, limit]
  );
}

/**
 * Get popular users based on total article view counts
 * @param {number} currentUserId - ID of the current user
 * @param {number} limit - Maximum number of users to return (default 20)
 * @returns {Promise<Array>} Array of popular users ordered by total view count
 */
export async function getPopularUsers(currentUserId, limit = 20) {
  const db = await getDatabase();
  
  return await db.all(
    `SELECT 
      u.id,
      u.username,
      u.name,
      u.bio,
      u.avatar_image_id as avatarImageId,
      COALESCE(u.avatar_url, i.url) as avatarUrl,
      COUNT(DISTINCT f.follower_user_id) as followersCount,
      COUNT(DISTINCT a.id) as articleCount,
      COALESCE(SUM(a.view_count), 0) as totalViews,
      CASE WHEN EXISTS (
        SELECT 1 FROM follows 
        WHERE follower_user_id = ? AND followee_user_id = u.id
      ) THEN 1 ELSE 0 END as isFollowing
     FROM users u
     LEFT JOIN images i ON u.avatar_image_id = i.id
     LEFT JOIN follows f ON f.followee_user_id = u.id
     LEFT JOIN articles a ON a.author_id = u.id
     WHERE u.id != ?
     GROUP BY u.id
     HAVING COUNT(DISTINCT a.id) > 0
     ORDER BY totalViews DESC, followersCount DESC
     LIMIT ?`,
    [currentUserId, currentUserId, limit]
  );
}

/**
 * Get active writers based on latest article updates and view counts
 * @param {number} currentUserId - ID of the current user
 * @param {number} limit - Maximum number of users to return (default 20)
 * @returns {Promise<Array>} Array of active writers ordered by recent activity and views
 */
export async function getActiveWriters(currentUserId, limit = 20) {
  const db = await getDatabase();
  
  return await db.all(
    `SELECT 
      u.id,
      u.username,
      u.name,
      u.bio,
      u.avatar_image_id as avatarImageId,
      COALESCE(u.avatar_url, i.url) as avatarUrl,
      COUNT(DISTINCT f.follower_user_id) as followersCount,
      COUNT(DISTINCT a.id) as articleCount,
      MAX(a.updated_at) as lastArticleUpdate,
      COALESCE(SUM(a.view_count), 0) as totalViews,
      CASE WHEN EXISTS (
        SELECT 1 FROM follows 
        WHERE follower_user_id = ? AND followee_user_id = u.id
      ) THEN 1 ELSE 0 END as isFollowing
     FROM users u
     LEFT JOIN images i ON u.avatar_image_id = i.id
     LEFT JOIN follows f ON f.followee_user_id = u.id
     LEFT JOIN articles a ON a.author_id = u.id
     WHERE u.id != ?
     GROUP BY u.id
     HAVING COUNT(DISTINCT a.id) > 0
     ORDER BY lastArticleUpdate DESC, totalViews DESC
     LIMIT ?`,
    [currentUserId, currentUserId, limit]
  );
}
