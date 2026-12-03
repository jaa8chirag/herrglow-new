import type { Metadata } from "next";
import { getAllServicesForExplorer } from "@herrglow/core";
import { Container } from "@herrglow/ui";
import { Breadcrumbs } from "@/components/parts";
import { CustomComboBuilder, type ComboItem } from "@/components/services/CustomComboBuilder";
import { getLiveCities } from "@/lib/data";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Make Your Own Combo | Custom Doorstep Salon Package | HerrGlow",
  description:
    "Build your custom doorstep salon package. Choose from eyebrow threading, waxing, facial cleanups, and mani-pedi spa. Minimum order ₹499 with 100% Free Doorstep Travel across Delhi NCR.",
  path: "/custom-combo",
});

export default async function CustomComboPage() {
  const [cities, services] = await Promise.all([getLiveCities(), getAllServicesForExplorer()]);

  // every live service is searchable; services with options become one row per option
  const catalog: ComboItem[] = [];
  for (const s of services) {
    if (s.isPackage) continue;
    const base = Number(s.offerPrice ?? s.price ?? 0);
    const mk = (id: string, title: string, price: number): ComboItem => ({
      id,
      slug: s.slug,
      title,
      category: s.category.slug,
      categoryLabel: s.category.name,
      price: Math.round(price),
      duration: s.duration ?? "",
    });
    if (s.variants.length > 0) {
      for (const v of s.variants) {
        const price = Number(v.offerPrice ?? v.price ?? base);
        if (price > 0) catalog.push(mk(`${s.id}:${v.name}`, `${s.title} (${v.name})`, price));
      }
    } else if (base > 0) {
      catalog.push(mk(s.id, s.title, base));
    }
  }

  return (
    <div className="bg-gradient-to-b from-blush-50/50 via-white to-ivory min-h-dvh pt-4 sm:pt-6 pb-16">
      <Container className="space-y-4">
        <Breadcrumbs
          items={[
            { name: "Packages", path: "/packages" },
            { name: "Make Your Own Combo", path: "/custom-combo" },
          ]}
        />

        <CustomComboBuilder cities={cities} catalog={catalog} />
      </Container>
    </div>
  );
}
