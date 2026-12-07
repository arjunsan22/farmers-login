const apiBase = import.meta.env.VITE_API_URL || '';
const BACKEND_ORIGIN = apiBase.startsWith('http') ? apiBase.replace(/\/api\/?$/, '') : '';

export const resolveMediaUrl = (value, legacyFolder = 'product-images', fallback = '/images/ban1.png') => {
  if (!value) return fallback;
  if (value.startsWith('http://') || value.startsWith('https://')) {
    return value;
  }
  if (value.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${value}`;
  }
  if (value.startsWith('/')) {
    return value;
  }
  return `${BACKEND_ORIGIN}/uploads/${legacyFolder}/${value}`;
};

export const resolveProductImage = (images) => {
  const first = Array.isArray(images) ? images[0] : images;
  return resolveMediaUrl(first, 'product-images', '/images/vegees.jpg');
};

export const resolveProfileImage = (userImage) => {
  return resolveMediaUrl(userImage, 'profile-images', '/images/orginal2.png');
};

export const resolveBlogImage = (picture) => {
  return resolveMediaUrl(picture, 'blog-images', '/images/frontbanner2.jpg');
};
