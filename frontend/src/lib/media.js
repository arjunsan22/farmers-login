export const resolveMediaUrl = (value, legacyFolder = 'product-images', fallback = '/images/ban1.png') => {
  if (!value) return fallback;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return value;
  }
  return `/uploads/${legacyFolder}/${value}`;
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
