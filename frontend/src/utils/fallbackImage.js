/**
 * Generates a crisp inline SVG placeholder so products/categories
 * never show a broken image icon even in offline college demo environments.
 */
export function buildFallbackImage(label = 'Khareedo.com') {
  const safeLabel = String(label || 'Khareedo.com')
    .replace(/[<>&"']/g, '')
    .slice(0, 22);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#eef2ff" />
          <stop offset="100%" stop-color="#e2e8f0" />
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g)" />
      <circle cx="300" cy="255" r="56" fill="#0f172a" opacity="0.08" />
      <path d="M276 262h48l-6 26h-36l-6-26zm8-12a16 16 0 1 1 32 0" fill="none" stroke="#4338ca" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <text x="300" y="362" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#334155">${safeLabel}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
