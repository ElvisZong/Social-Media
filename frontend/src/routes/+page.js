/**
 * Home Page Load
 *
 * Load data before the page renders
 * @author Htin Kyaw
 */

// Disable server-side rendering
export const ssr = false;

import { BASE_URL } from "../lib/js/api-urls";

export async function load({ parent, fetch }) {
  const { isLoggedIn, user } = await parent();
  return { isLoggedIn, user };
}