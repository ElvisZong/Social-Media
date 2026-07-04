/*
 * Author: Htin Kyaw
 * Description: Yup validation schemas for API requests
 */

import * as yup from "yup";

/**
 * User Registration Schema
 */
export const userRegistrationSchema = yup.object({
  username: yup
    .string()
    .required("Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(40, "Username must not exceed 40 characters")
    .matches(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must not exceed 100 characters"),
  
  confirmPassword: yup
    .string()
    .required("Confirm password is required")
    .oneOf([yup.ref("password")], "Passwords must match"),
  
  name: yup
    .string()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must not exceed 120 characters"),
  
  dateOfBirth: yup
    .date()
    .required("Date of birth is required")
    .max(new Date(), "Date of birth cannot be in the future")
    .test("age", "User must be at least 13 years old", function(value) {
      if (!value) return false;
      const cutoff = new Date();
      cutoff.setFullYear(cutoff.getFullYear() - 13);
      return value <= cutoff;
    }),
  
  bio: yup
    .string()
    .max(500, "Bio must not exceed 500 characters")
    .nullable()
    .optional(),
  
  avatarImageId: yup
    .number()
    .integer("Avatar image ID must be an integer")
    .positive("Avatar image ID must be positive")
    .nullable()
    .optional()
});

/**
 * User Update Schema (all fields optional)
 */
export const userUpdateSchema = yup.object({
  username: yup
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(40, "Username must not exceed 40 characters")
    .matches(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional(),
  
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must not exceed 100 characters")
    .optional(),
  
  name: yup
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must not exceed 120 characters")
    .optional(),
  
  dateOfBirth: yup
    .date()
    .max(new Date(), "Date of birth cannot be in the future")
    .test("age", "User must be at least 13 years old", function(value) {
      if (!value) return true; // Skip validation if not provided
      const cutoff = new Date();
      cutoff.setFullYear(cutoff.getFullYear() - 13);
      return value <= cutoff;
    })
    .optional(),
  
  bio: yup
    .string()
    .max(500, "Bio must not exceed 500 characters")
    .nullable()
    .optional(),
  
  avatarImageId: yup
    .number()
    .integer("Avatar image ID must be an integer")
    .positive("Avatar image ID must be positive")
    .nullable()
    .optional(),
  
  avatarUrl: yup
    .string()
    .test("valid-url-or-path", "Avatar URL must be a valid URL or path", function(value) {
      if (!value) return true; // Allow null/undefined
      // Allow full URLs (http:// or https://)
      if (value.startsWith('http://') || value.startsWith('https://')) {
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      }
      // Allow relative paths that start with /
      if (value.startsWith('/')) {
        return true;
      }
      return false;
    })
    .max(500, "Avatar URL must not exceed 500 characters")
    .nullable()
    .optional()
}).test(
  "at-least-one-field",
  "At least one field must be provided for update",
  (obj) => Object.keys(obj).length > 0
);

/**
 * Login Schema
 */
export const loginSchema = yup.object({
  username: yup
    .string()
    .required("Username is required")
    .min(3, "Username must be at least 3 characters"),
  
  password: yup
    .string()
    .required("Password is required")
});

/**
 * Username Check Schema
 */
export const usernameCheckSchema = yup.object({
  username: yup
    .string()
    .required("Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(40, "Username must not exceed 40 characters")
});

/**
 * User ID Param Schema
 */
export const userIdParamSchema = yup.object({
  id: yup
    .number()
    .integer("User ID must be an integer")
    .positive("User ID must be positive")
    .required("User ID is required")
});

/**
 * Follow/Unfollow Params Schema
 */
export const followParamsSchema = yup.object({
  userId: yup
    .number()
    .integer("User ID must be an integer")
    .positive("User ID must be positive")
    .required("User ID is required"),
  followeeId: yup
    .number()
    .integer("Followee ID must be an integer")
    .positive("Followee ID must be positive")
    .required("Followee ID is required")
});

/**
 * Followers/Followees Params Schema
 */
export const userFollowsParamsSchema = yup.object({
  userId: yup
    .number()
    .integer("User ID must be an integer")
    .positive("User ID must be positive")
    .required("User ID is required")
});

/**
 * Middleware to validate request body against a schema
 */
export const validateBody = (schema) => async (req, res, next) => {
  try {
    await schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    next();
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(422).json({
        error: "ValidationError",
        message: error.errors.join(", "),
        details: error.inner.map(err => ({
          path: err.path,
          message: err.message
        }))
      });
    }
    next(error);
  }
};

/**
 * Middleware to validate query parameters against a schema
 */
export const validateQuery = (schema) => async (req, res, next) => {
  try {
    await schema.validate(req.query, { abortEarly: false, stripUnknown: true });
    next();
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(422).json({
        error: "ValidationError",
        message: error.errors.join(", "),
        details: error.inner.map(err => ({
          path: err.path,
          message: err.message
        }))
      });
    }
    next(error);
  }
};

/**
 * Middleware to validate route parameters against a schema
 */
export const validateParams = (schema) => async (req, res, next) => {
  try {
    // Convert string params to appropriate types
    const params = {};
    for (const [key, value] of Object.entries(req.params)) {
      // Try to convert to number if it looks like a number
      params[key] = /^\d+$/.test(value) ? parseInt(value, 10) : value;
    }
    
    await schema.validate(params, { abortEarly: false, stripUnknown: true });
    next();
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({
        error: "ValidationError",
        message: error.errors.join(", "),
        details: error.inner.map(err => ({
          path: err.path,
          message: err.message
        }))
      });
    }
    next(error);
  }
};
