import { getDatabase } from "./database.js";
import { updateDatabase } from "./util.js";
import yup from "yup";

/**
 * Get Image
 * @author Nathan Naylin
 */
export const getImage = async (id) => {
  const db = await getDatabase();
  const image = await db.get(`SELECT * FROM images WHERE id = ?`, id);
  return image;
};

/**
 * Add Image
 * @author Nathan Naylin
 */
export const addImage = async (userId, url, imageType = 'avatar') => {
  const db = await getDatabase();
  const dbResult = await db.run(
    `INSERT INTO images (owner_user_id, url, image_type) VALUES (?, ?, ?)`,
    userId,
    url,
    imageType
  );
  return dbResult.changes <= 0 ? null : dbResult.lastID;
};

/**
 * Get Default Avatars
 * @author Nathan Naylin
 */
export const getDefaultAvatars = async () => {
  const db = await getDatabase();
  const images = await db.all(`SELECT * FROM images WHERE image_type = 'default-avatar'`);
  return images;
};
