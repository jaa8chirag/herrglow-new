/** Makes this DB's public content identical to a content-export.json made by export-content.ts.
 *  Rows are matched by slug (ids may differ between databases) and every id reference is remapped.
 *  Leads, customers, pros, admin users and settings are never touched.
 *  Services that already have leads are kept (set INACTIVE) instead of deleted.
 *  Usage: tsx scripts/import-content.ts content-export.json [--apply]   (default is a dry run) */
import { readFileSync } from "node:fs";
import { Prisma, prisma } from "../src";
import { syncPages } from "@herrglow/core";

const file = process.argv[2];
const APPLY = process.argv.includes("--apply");
if (!file) throw new Error("usage: import-content.ts <file.json> [--apply]");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const d = JSON.parse(readFileSync(file, "utf8")) as Record<string, Row[]>;

const JSON_FIELDS = new Set(["faqs"]);
const clean = (r: Row, drop: string[] = []): Row => {
  const o: Row = {};
  for (const [k, v] of Object.entries(r)) {
    if (drop.includes(k)) continue;
    o[k] = v === null && JSON_FIELDS.has(k) ? Prisma.JsonNull : v;
  }
  return o;
};
const log = (...a: unknown[]) => console.log(...a);

async function run(tx: Prisma.TransactionClient) {
  // ── 1. delete server content that is not in the local export ──
  const keep = (k: string) => new Set(d[k]!.map((r) => r.slug as string));
  const stats: Record<string, number> = {};

  const svcKeep = keep("service");
  const extraSvcs = await tx.service.findMany({
    where: { slug: { notIn: [...svcKeep] } },
    select: { id: true, slug: true, _count: { select: { leads: true } } },
  });
  const delIds = extraSvcs.filter((s) => s._count.leads === 0).map((s) => s.id);
  const blocked = extraSvcs.filter((s) => s._count.leads > 0);
  await tx.service.deleteMany({ where: { id: { in: delIds } } });
  for (const s of blocked) {
    await tx.service.update({
      where: { id: s.id },
      data: { status: "INACTIVE", legacyId: null, featured: false, isPopular: false },
    });
  }
  stats["services deleted"] = delIds.length;
  stats["services kept inactive (have leads)"] = blocked.length;

  stats["blogs deleted"] = (
    await tx.blog.deleteMany({ where: { slug: { notIn: [...keep("blog")] } } })
  ).count;
  stats["packages deleted"] = (
    await tx.package.deleteMany({
      where: { slug: { notIn: [...keep("package")] }, leads: { none: {} } },
    })
  ).count;
  stats["categories deleted"] = (
    await tx.category.deleteMany({
      where: { slug: { notIn: [...keep("category")] }, services: { none: {} } },
    })
  ).count;
  await tx.testimonial.deleteMany({});
  await tx.galleryItem.deleteMany({});

  // ── 2. upsert by natural key, building local-id → server-id maps ──
  const catMap = new Map<string, string>();
  for (const r of d.category!) {
    const row = clean(r, ["id", "relatedCategoryIds"]);
    const s = await tx.category.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
    catMap.set(r.id, s.id);
  }
  for (const r of d.category!) {
    await tx.category.update({
      where: { id: catMap.get(r.id)! },
      data: {
        relatedCategoryIds: (r.relatedCategoryIds as string[])
          .map((i) => catMap.get(i))
          .filter(Boolean) as string[],
      },
    });
  }

  const subMap = new Map<string, string>();
  for (const r of d.subCategory!) {
    const categoryId = catMap.get(r.categoryId)!;
    const row = { ...clean(r, ["id", "categoryId"]), categoryId };
    const s = await tx.subCategory.upsert({
      where: { categoryId_slug: { categoryId, slug: r.slug } },
      update: row,
      create: { ...row, id: r.id },
    });
    subMap.set(r.id, s.id);
  }

  const svcMap = new Map<string, string>();
  // free legacy ids held by differently-slugged rows so the unique index can't collide
  await tx.service.updateMany({ where: { slug: { in: [...svcKeep] } }, data: { legacyId: null } });
  for (const r of d.service!) {
    const row = {
      ...clean(r, [
        "id",
        "categoryId",
        "subCategoryId",
        "mergedIntoId",
        "relatedServiceIds",
        "upsellServiceIds",
        "createdAt",
        "updatedAt",
        "leadCount",
        "viewCount",
      ]),
      categoryId: catMap.get(r.categoryId)!,
      subCategoryId: r.subCategoryId ? (subMap.get(r.subCategoryId) ?? null) : null,
    };
    const s = await tx.service.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
    svcMap.set(r.id, s.id);
  }
  const mapIds = (a: string[]) => a.map((i) => svcMap.get(i)).filter(Boolean) as string[];
  for (const r of d.service!) {
    await tx.service.update({
      where: { id: svcMap.get(r.id)! },
      data: {
        mergedIntoId: r.mergedIntoId ? (svcMap.get(r.mergedIntoId) ?? null) : null,
        relatedServiceIds: mapIds(r.relatedServiceIds),
        upsellServiceIds: mapIds(r.upsellServiceIds),
      },
    });
  }

  // children: wipe + recreate for the synced services
  const sIds = [...svcMap.values()];
  await tx.serviceVariant.deleteMany({ where: { serviceId: { in: sIds } } });
  await tx.serviceVariant.createMany({
    data: d
      .serviceVariant!.filter((r) => svcMap.has(r.serviceId))
      .map((r) => ({
        ...clean(r, ["id"]),
        serviceId: svcMap.get(r.serviceId)!,
        linkedServiceId: r.linkedServiceId ? (svcMap.get(r.linkedServiceId) ?? null) : null,
      })) as never,
  });
  await tx.serviceAddon.deleteMany({ where: { serviceId: { in: sIds } } });
  await tx.serviceAddon.createMany({
    data: d
      .serviceAddon!.filter((r) => svcMap.has(r.serviceId))
      .map((r) => ({ ...clean(r, ["id"]), serviceId: svcMap.get(r.serviceId)! })) as never,
  });

  const pkgMap = new Map<string, string>();
  for (const r of d.package!) {
    const row = clean(r, ["id"]);
    const s = await tx.package.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
    pkgMap.set(r.id, s.id);
  }
  await tx.packageService.deleteMany({});
  await tx.packageService.createMany({
    data: d
      .packageService!.filter((r) => pkgMap.has(r.packageId) && svcMap.has(r.serviceId))
      .map((r) => ({
        packageId: pkgMap.get(r.packageId)!,
        serviceId: svcMap.get(r.serviceId)!,
      })),
  });

  const cityMap = new Map<string, string>();
  for (const r of d.city!) {
    const row = clean(r, ["id"]);
    const s = await tx.city.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
    cityMap.set(r.id, s.id);
  }
  for (const r of d.categoryCity!) {
    const row = {
      ...clean(r, ["id", "categoryId", "cityId", "createdAt", "updatedAt"]),
      categoryId: catMap.get(r.categoryId)!,
      cityId: cityMap.get(r.cityId)!,
    };
    await tx.categoryCity.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
  }
  await tx.serviceCity.deleteMany({ where: { serviceId: { in: sIds } } });
  await tx.serviceCity.createMany({
    data: d
      .serviceCity!.filter((r) => svcMap.has(r.serviceId) && cityMap.has(r.cityId))
      .map((r) => ({
        ...clean(r),
        serviceId: svcMap.get(r.serviceId)!,
        cityId: cityMap.get(r.cityId)!,
      })) as never,
  });

  const areaMap = new Map<string, string>();
  for (const r of d.area!) {
    const row = clean(r, ["id", "leadCount"]);
    const s = await tx.area.upsert({
      where: { slug: r.slug },
      update: row,
      create: { ...row, id: r.id },
    });
    areaMap.set(r.id, s.id);
  }
  await tx.areaNearby.deleteMany({});
  await tx.areaNearby.createMany({
    data: d
      .areaNearby!.filter((r) => areaMap.has(r.areaId) && areaMap.has(r.nearbyId))
      .map((r) => ({
        areaId: areaMap.get(r.areaId)!,
        nearbyId: areaMap.get(r.nearbyId)!,
      })),
  });

  for (const r of d.blog!) {
    const row = clean(r, ["id"]);
    await tx.blog.upsert({ where: { slug: r.slug }, update: row, create: { ...row, id: r.id } });
  }
  await tx.testimonial.createMany({ data: d.testimonial!.map((r) => clean(r, ["id"])) as never });
  await tx.galleryItem.createMany({ data: d.galleryItem!.map((r) => clean(r, ["id"])) as never });
  for (const r of d.redirect!) {
    await tx.redirect.upsert({
      where: { fromPath: r.fromPath },
      update: clean(r),
      create: clean(r) as never,
    });
  }

  log("summary:", {
    ...stats,
    categories: catMap.size,
    services: svcMap.size,
    variants: d.serviceVariant!.length,
    areas: areaMap.size,
    blogs: d.blog!.length,
  });
  if (!APPLY) throw new Error("DRY_RUN_ROLLBACK");
}

try {
  await prisma.$transaction(run, { timeout: 120_000, maxWait: 20_000 });
  log("APPLIED. Running syncPages…");
  await syncPages();
  log("done");
} catch (e) {
  if (e instanceof Error && e.message === "DRY_RUN_ROLLBACK")
    log("DRY RUN OK — nothing changed. Re-run with --apply.");
  else throw e;
}
await prisma.$disconnect();
