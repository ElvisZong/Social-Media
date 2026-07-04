import { writable } from 'svelte/store';

// Toast notification store
function createToastStore() {
  const { subscribe, update } = writable([]);

  let idCounter = 0;

  return {
    subscribe,

    show: (message, type = 'info', duration = 3000) => {
      const id = idCounter++;
      const toast = { id, message, type, duration };

      update(toasts => [...toasts, toast]);

      if (duration > 0) {
        setTimeout(() => {
          update(toasts => toasts.filter(t => t.id !== id));
        }, duration);
      }

      return id;
    },

    addToast: (message, type = 'info', duration = 3000) => {
      const id = idCounter++;
      const toast = { id, message, type, duration };

      update(toasts => [...toasts, toast]);

      if (duration > 0) {
        setTimeout(() => {
          update(toasts => toasts.filter(t => t.id !== id));
        }, duration);
      }

      return id;
    },

    success: (message, duration = 3000) => {
      return createToastStore().show(message, 'success', duration);
    },

    error: (message, duration = 5000) => {
      return createToastStore().show(message, 'error', duration);
    },

    info: (message, duration = 3000) => {
      return createToastStore().show(message, 'info', duration);
    },

    dismiss: (id) => {
      update(toasts => toasts.filter(t => t.id !== id));
    },

    clear: () => {
      update(() => []);
    },
  };
}

export const toastStore = createToastStore();

// Loading state store
export const loadingStore = writable(false);

// Modal store
function createModalStore() {
  const { subscribe, set } = writable({
    isOpen: false,
    component: null,
    props: {},
  });

  return {
    subscribe,

    open: (component, props = {}) => {
      set({ isOpen: true, component, props });
    },

    close: () => {
      set({ isOpen: false, component: null, props: {} });
    },
  };
}

export const modalStore = createModalStore();

// Search query store
export const searchStore = writable('');

// Sort option store
export const sortStore = writable('latest');

/**
 * Get the full avatar URL, handling both relative paths and absolute URLs
 * @param {string} avatarUrl - The avatar URL from the backend (could be relative or absolute)
 * @param {string} imagesBaseUrl - The base URL for images (e.g., http://localhost:3000)
 * @returns {string} The full avatar URL
 * 
 * @author Htin Kyaw
 */
export function getAvatarUrl(avatarUrl, imagesBaseUrl) {
  if (!avatarUrl || avatarUrl.trim() === '') return `${imagesBaseUrl}/images/default-avatar.png`;

  // If it's already a full URL (starts with http:// or https:// or data:), return as-is
  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://') || avatarUrl.startsWith('data:')) {
    return avatarUrl;
  }

  // Otherwise, prepend the base URL
  return `${imagesBaseUrl}${avatarUrl}`;
}

export function getArticleImageUrl(imageUrl, imagesBaseUrl) {
  if (!imageUrl || imageUrl.trim() === '') return `${imagesBaseUrl}/images/default-article.jpg`;

  // If it's already a full URL (starts with http:// or https://), return as-is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  // Otherwise, prepend the base URL
  return `${imagesBaseUrl}${imageUrl}`;
}
