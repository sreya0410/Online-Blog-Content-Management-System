/**
 * Curated category photography, vibrant colour themes, and verified image fallbacks.
 * Used as dynamic visual styling alongside real MongoDB category/post records.
 */

export const HERO_EDITORIAL_IMAGE =
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80';

export const AUTH_SHOWCASE_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';

export const COVER_PRESETS = [
  {
    label: 'Technology',
    url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Food',
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Travel',
    url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Lifestyle',
    url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Education',
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  },
];

const CATEGORY_THEMES = {
  technology: {
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(109, 40, 217, 0.85), rgba(79, 70, 229, 0.72))',
    accent: '#7c3aed',
    softBg: '#f3e8ff',
  },
  food: {
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(244, 63, 94, 0.86), rgba(249, 115, 22, 0.72))',
    accent: '#f43f5e',
    softBg: '#ffe4e6',
  },
  travel: {
    image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(14, 165, 233, 0.86), rgba(109, 40, 217, 0.72))',
    accent: '#0284c7',
    softBg: '#e0f2fe',
  },
  lifestyle: {
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.85), rgba(139, 92, 246, 0.72))',
    accent: '#db2777',
    softBg: '#fce7f3',
  },
  education: {
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(249, 115, 22, 0.86), rgba(219, 39, 119, 0.72))',
    accent: '#ea580c',
    softBg: '#ffedd5',
  },
};

export const getCategoryVisual = (categoryName = '') => {
  const key = (categoryName || '').trim().toLowerCase();
  if (CATEGORY_THEMES[key]) {
    return CATEGORY_THEMES[key];
  }
  return {
    image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    gradient: 'linear-gradient(135deg, rgba(109, 40, 217, 0.84), rgba(244, 63, 94, 0.74))',
    accent: '#6d28d9',
    softBg: '#f3e8ff',
  };
};
