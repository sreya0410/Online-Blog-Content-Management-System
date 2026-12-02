/**
 * Generates an inline SVG data URI avatar with the user's initials
 * so avatars never break offline or depend on external placeholder services.
 */
export const getAvatarUrl = (avatarUrl, name = 'User') => {
  if (avatarUrl && avatarUrl.trim() !== '' && !avatarUrl.includes('via.placeholder.com')) {
    return avatarUrl;
  }

  const initial = (name && name.trim()[0] ? name.trim()[0] : 'U').toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <rect width="80" height="80" rx="40" fill="#6366f1"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="34" font-weight="700">${initial}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

/**
 * Generates a vibrant inline SVG gradient fallback cover image for blog cards
 * when no cover image URL is provided or an external URL fails to load.
 */
export const getFallbackCoverUrl = (categoryName = 'Story') => {
  const label = (categoryName || 'Story').slice(0, 18).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="55%" stop-color="#8b5cf6"/>
        <stop offset="100%" stop-color="#f43f5e"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="680" cy="95" r="110" fill="rgba(255,255,255,0.12)"/>
    <circle cx="130" cy="370" r="140" fill="rgba(255,255,255,0.10)"/>
    <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.92)" font-family="Arial, sans-serif" font-size="36" font-weight="700">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
