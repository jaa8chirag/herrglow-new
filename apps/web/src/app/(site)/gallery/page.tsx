import type { Metadata } from "next";
import { getHomeExtras } from "@herrglow/core";
import { Container, Section } from "@herrglow/ui";
import { PortfolioGallery } from "@/components/page/Lightbox";
import { PageHero } from "@/components/page/PageHero";
import { getMediaKeys } from "@/lib/data";
import { realImage } from "@/lib/media";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 600;

export const metadata: Metadata = buildMetadata({
  title: "Gallery: Bridal, Party & Salon Looks by HerrGlow",
  description:
    "Browse real looks created by HerrGlow makeup artists and beauticians: bridal makeup, party glam, hair styling and more.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const [extras, keys] = await Promise.all([getHomeExtras(), getMediaKeys()]);
  const images = extras.gallery
    .map((g) => ({ src: realImage(keys, g.mediaPath), alt: g.alt || g.title }))
    .filter((g): g is { src: string; alt: string } => !!g.src);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Gallery", path: "/gallery" }]}
        title="Our work, up close"
        intro="Real looks created by our artists at customers' homes across Delhi NCR."
      />
      <Section className="py-4 sm:py-6">
        <Container>
          {images.length > 0 ? (
            <PortfolioGallery images={images} />
          ) : (
            <p className="py-16 text-center text-ink-soft">Gallery photos are coming soon.</p>
          )}
        </Container>
      </Section>
    </>
  );
}
