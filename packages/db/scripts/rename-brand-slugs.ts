/** Renames service slugs that contain brand names and keeps the old URLs alive with 301s. */
import { prisma } from "../src";
import { syncPages } from "@herrglow/core";

const MAP: Record<string, string> = {
  "full-body-waxing-rica": "full-body-waxing-premium",
  "o3-professional-brightening-manicure": "professional-brightening-manicure",
  "fyc-professional-jelly-pedicure": "professional-jelly-pedicure",
  "bikini-waxing-rica-wax": "bikini-waxing-premium-wax",
  "full-arms-full-legs-rica-wax": "full-arms-full-legs-premium-wax",
};
const CITIES = ["delhi", "noida", "greater-noida"];

for (const [oldSlug, newSlug] of Object.entries(MAP)) {
  const svc = await prisma.service.findUnique({
    where: { slug: oldSlug },
    include: { category: { select: { slug: true } } },
  });
  if (!svc) {
    console.log("skip (already renamed):", oldSlug);
    continue;
  }
  await prisma.service.update({ where: { id: svc.id }, data: { slug: newSlug } });
  const froms = [
    [`/services/${svc.category.slug}/${oldSlug}`, `/services/${svc.category.slug}/${newSlug}`],
    [`/services/${oldSlug}`, `/services/${newSlug}`],
    ...CITIES.map((c) => [`/${oldSlug}-in-${c}`, `/${newSlug}-in-${c}`]),
  ];
  for (const [from, to] of froms) {
    await prisma.redirect.upsert({
      where: { fromPath: from! },
      update: { toPath: to!, code: "MOVED_301", note: "brand name removed from slug" },
      create: {
        fromPath: from!,
        toPath: to!,
        code: "MOVED_301",
        note: "brand name removed from slug",
      },
    });
  }
  await prisma.page.deleteMany({
    where: { OR: [{ url: { contains: oldSlug } }, { entityId: { contains: oldSlug } }] },
  });
  console.log("renamed", oldSlug, "→", newSlug);
}
await syncPages();
console.log("pages synced");
process.exit(0);
