const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

/**
 * Returns the correct image URL whether it's:
 * - A full web URL (https://images.unsplash.com/...)
 * - A local upload path (/uploads/filename.jpg)
 * - Empty/null → returns fallback
 */
export const getImageUrl = (image, fallback = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80') => {
  if (!image) return fallback;
  if (image.startsWith('http://') || image.startsWith('https://')) return image;
  return `${SERVER}${image}`;
};

export default getImageUrl;
