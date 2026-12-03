import { cn } from "@herrglow/ui";
import type { SocialLink } from "@/lib/socials";

const PATHS: Record<SocialLink["key"], React.ReactNode> = {
  instagram: (
    <>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
    </>
  ),
  facebook: (
    <path
      fill="currentColor"
      d="M13.5 21v-7.6h2.6l.4-3H13.5V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3z"
    />
  ),
  youtube: (
    <>
      <path
        fill="currentColor"
        d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z"
      />
      <path fill="#190618" d="M10 15.2V8.8l5.2 3.2-5.2 3.2z" />
    </>
  ),
};

export function BrandIcon({ k, className }: { k: SocialLink["key"]; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-5", className)}>
      {PATHS[k]}
    </svg>
  );
}

/** Round icon buttons (footer, dark background). */
export function SocialIconRow({ links, className }: { links: SocialLink[]; className?: string }) {
  return (
    <div className={cn("flex gap-2.5", className)}>
      {links.map((s) => (
        <a
          key={s.key}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`HerrGlow on ${s.label}`}
          title={s.label}
          className="grid size-11 place-items-center rounded-full border border-white/20 text-gold-300 transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-white/10 hover:text-gold-200"
        >
          <BrandIcon k={s.key} className="size-5" />
        </a>
      ))}
    </div>
  );
}

/** Labelled buttons (contact page, light background). */
export function SocialButtons({ links, className }: { links: SocialLink[]; className?: string }) {
  const tone: Record<SocialLink["key"], string> = {
    instagram: "from-[#f58529] via-[#dd2a7b] to-[#8134af]",
    facebook: "from-[#1877f2] to-[#0f5ec9]",
    youtube: "from-[#ff0000] to-[#c40000]",
  };
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      {links.map((s) => (
        <a
          key={s.key}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`HerrGlow on ${s.label}`}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-br px-4 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift",
            tone[s.key]
          )}
        >
          <BrandIcon k={s.key} className="size-5 text-white" />
          {s.label}
        </a>
      ))}
    </div>
  );
}
