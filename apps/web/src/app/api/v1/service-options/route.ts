import { getAllServicesForExplorer } from "@herrglow/core";

/** Light list for the booking form's service picker. Public data only. */
export async function GET() {
  const rows = await getAllServicesForExplorer();
  return Response.json(
    rows.map((s) => ({
      slug: s.slug,
      title: s.title,
      category: s.category.name,
      price: (s.offerPrice ?? s.price) ? Number(s.offerPrice ?? s.price) : null,
      priceLabel: s.priceLabel,
      variants: s.variants.map((v) => ({
        name: v.name,
        price: (v.offerPrice ?? v.price) ? Number(v.offerPrice ?? v.price) : null,
      })),
    })),
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
