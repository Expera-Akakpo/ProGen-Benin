import heroEducation from './hero_education_benin_1790781240424.jpg';
import stemGirls from './stem_robotics_girls_benin_1790781252969.jpg';
import hygieneWorkshop from './hygiene_sewing_workshop_benin_1790781264089.jpg';
import communityOutreach from './community_field_outreach_benin_1790781277017.jpg';

export const siteImages = {
  hero: heroEducation,
  stem: stemGirls,
  hygiene: hygieneWorkshop,
  community: communityOutreach,
};

const ASSET_FILENAME_MAP: Record<string, string> = {
  'hero_education_benin_1790781240424.jpg': heroEducation,
  'stem_robotics_girls_benin_1790781252969.jpg': stemGirls,
  'hygiene_sewing_workshop_benin_1790781264089.jpg': hygieneWorkshop,
  'community_field_outreach_benin_1790781277017.jpg': communityOutreach,
};

/**
 * Resolves stored image/media URLs cleanly across dev & production builds:
 * - Maps legacy `/src/assets/images/<file>` paths from seeded DB rows to bundled Vite assets
 * - Preserves `/api/files/...`, `data:`, `http://`, `https://`, and `/assets/...` URLs
 * - Falls back to `siteImages.hero` when empty and fallback is requested
 */
export function resolveAssetUrl(url?: string | null, fallbackToDefault = true): string {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return fallbackToDefault ? siteImages.hero : '';
  }

  for (const [filename, resolved] of Object.entries(ASSET_FILENAME_MAP)) {
    if (trimmed.endsWith(filename)) {
      return resolved;
    }
  }

  return trimmed;
}
