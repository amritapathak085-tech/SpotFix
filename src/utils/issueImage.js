export const CATEGORY_FALLBACK_IMAGES = {
  Roadways: '/images/issues/roadways.jpg',
  'Street Lighting': '/images/issues/street-lighting.jpg',
  'Storm Drainage': '/images/issues/storm-drainage.jpg',
  'Parks & Public Space': '/images/issues/parks-public-space.jpg',
  'Traffic & Signals': '/images/issues/traffic-signals.jpg',
};

export const DEFAULT_ISSUE_FALLBACK_IMAGE = '/images/issues/roadways.jpg';

export function getCategoryFallbackImage(category) {
  if (!category || typeof category !== 'string') {
    return DEFAULT_ISSUE_FALLBACK_IMAGE;
  }
  const normalized = category.trim().toLowerCase();
  const matchedKey = Object.keys(CATEGORY_FALLBACK_IMAGES).find(
    (key) => key.toLowerCase() === normalized
  );
  return matchedKey
    ? CATEGORY_FALLBACK_IMAGES[matchedKey]
    : DEFAULT_ISSUE_FALLBACK_IMAGE;
}

export function resolveIssueImage(issue) {
  const rawUrl = typeof issue?.imageUrl === 'string' ? issue.imageUrl.trim() : '';
  const categoryFallback = getCategoryFallbackImage(issue?.category);

  if (rawUrl) {
    return {
      src: rawUrl,
      fallbackSrc: categoryFallback,
      isFallback: false,
    };
  }

  return {
    src: categoryFallback,
    fallbackSrc: DEFAULT_ISSUE_FALLBACK_IMAGE,
    isFallback: true,
  };
}
