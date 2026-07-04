/*
* Author: Htin Kyaw
* Description: Data Access Object for Follows
*/


import { getDatabase } from "./database.js";

export async function follow(followerId, followeeId) {
  const db = await getDatabase();
  if (followerId === followeeId) {
    throw new Error("Cannot follow yourself");
  }

  // Check if already following
  const existingFollow = await db.get(
    `SELECT 1 FROM follows WHERE follower_user_id = ? AND followee_user_id = ?`,
    [followerId, followeeId]
  );
  
  if (existingFollow) {
    throw new Error("Already following this user");
  }

  await db.run(
    `INSERT INTO follows (follower_user_id, followee_user_id) VALUES (?, ?)`,
    [followerId, followeeId]
  );

  return { followerId, followeeId, following: true };
}


export async function unfollow(followerId, followeeId) {
  const db = await getDatabase();
  const res = await db.run(
    `DELETE FROM follows WHERE follower_user_id = ? AND followee_user_id = ?`,
    [followerId, followeeId]
  );
  if (res.changes === 0) {
    throw new Error("Follow not found");
  }
  return { followerId, followeeId, following: false };
}


//this function lists all followers of a user
export async function listFollowers(userId) {
  const db = await getDatabase();
  return await db.all(
    `SELECT u.id, u.username, u.name, 
      img.url as avatarUrl
       FROM follows f
       JOIN users u ON u.id = f.follower_user_id
       LEFT JOIN images img ON img.id = u.avatar_image_id
      WHERE f.followee_user_id = ?
      ORDER BY f.created_at DESC`,
    [userId]
  );
}

//this function lists all Followees of a user
export async function listFollowees(userId) {
  const db = await getDatabase();
  return await db.all(
    `SELECT u.id, u.username, u.name, 
      img.url as avatarUrl
       FROM follows f
       JOIN users u ON u.id = f.followee_user_id
       LEFT JOIN images img ON img.id = u.avatar_image_id
      WHERE f.follower_user_id = ?
      ORDER BY f.created_at DESC`,
    [userId]
  );
}

// Get follower count for a user
export async function getFollowerCount(userId) {
  const db = await getDatabase();
  const result = await db.get(
    `SELECT COUNT(*) as count FROM follows WHERE followee_user_id = ?`,
    [userId]
  );
  return result?.count || 0;
}

// Get following count for a user
export async function getFollowingCount(userId) {
  const db = await getDatabase();
  const result = await db.get(
    `SELECT COUNT(*) as count FROM follows WHERE follower_user_id = ?`,
    [userId]
  );
  return result?.count || 0;
}

// Check if user A is following user B (already exists but let me verify it's here)
export async function isFollowing(followerId, followeeId) {
  const db = await getDatabase();
  const result = await db.get(
    `SELECT 1 FROM follows WHERE follower_user_id = ? AND followee_user_id = ?`,
    [followerId, followeeId]
  );
  return !!result;
}
