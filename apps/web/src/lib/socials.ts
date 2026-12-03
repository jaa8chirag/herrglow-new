export interface SocialLink {
  key: "instagram" | "facebook" | "youtube";
  label: string;
  href: string;
}

/** Official HerrGlow profiles. An admin setting (social_instagram / social_facebook / social_youtube) overrides these. */
const DEFAULTS: SocialLink[] = [
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/herrglow_/" },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597072954786",
  },
  { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@herrglow" },
];

export function getSocials(raw: Record<string, string | null | undefined> = {}): SocialLink[] {
  return DEFAULTS.map((d) => ({ ...d, href: raw[`social_${d.key}`]?.trim() || d.href }));
}
