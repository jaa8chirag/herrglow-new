import type { Metadata } from "next";
import { getHomeExtras } from "@herrglow/core";
import { Container, Section } from "@herrglow/ui";
import { ArtistCard } from "@/components/page/ArtistCard";
import { PageHero } from "@/components/page/PageHero";
import { getMediaKeys } from "@/lib/data";
import { realImage } from "@/lib/media";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 600;

export const metadata: Metadata = buildMetadata({
  title: "Our Beauticians & Makeup Artists | HerrGlow",
  description:
    "Meet the verified beauticians and makeup artists who visit your home across Delhi, Noida and Greater Noida.",
  path: "/artists",
});

export default async function ArtistsPage() {
  const [extras, keys] = await Promise.all([getHomeExtras(), getMediaKeys()]);
  const artists = extras.pros
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      photo: realImage(keys, p.photo),
      specialization: p.specialization,
      years: p.experienceYears,
      city: p.city,
      linked: extras.proPageSlugs.has(p.slug),
      kind: p.providerType === "MAKEOVER_ARTIST" ? "Makeup artist" : "Beautician",
    }))
    .sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || (b.years ?? 0) - (a.years ?? 0));

  return (
    <>
      <PageHero
        crumbs={[{ name: "Our beauticians", path: "/artists" }]}
        title="Meet our beauticians"
        intro="Every artist is background-verified and trained. They come to you with a complete, sanitised kit."
      />
      <Section className="py-4 sm:py-6">
        <Container>
          {artists.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {artists.map((a) => (
                <ArtistCard key={a.slug} a={a} />
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-ink-soft">Our artist profiles are coming soon.</p>
          )}
        </Container>
      </Section>
    </>
  );
}
