/**
 * Removes third-party product/brand names (MAC, Huda Beauty, L'Oréal, O3+, Rica, ...) from all
 * customer-facing text in the database. Run:  pnpm exec tsx scripts/clean-brand-names.ts [--apply]
 * Dry run by default (prints counts + a few before/after samples and anything still left over).
 */
import { prisma } from "../src";

const APPLY = process.argv.includes("--apply");

const MAKEUP =
  "(?:MAC(?:\\/PAC)?(?: Studio Fix)?|Huda Beauty|Huda|NARS|Kryolan(?: Derma)?|Bobbi Brown|Temptu|Smashbox|Too Faced|Charlotte Tilbury|Lakm[eé]|Cheryl['’]s|Dyson(?:\\/BaByliss)?|BaByliss|Estée Lauder|Maybelline)";

const RULES: [RegExp, string][] = [
  // ── "including <brand list>, paired with ..." (service descriptions) ──
  [/(salon-grade products) including [^<]*?(?=, paired with)/g, "$1"],
  // ── "(<brand list>)" after products / brands ──
  [/(authentic (?:branded )?(?:products|brands)) \([^)]*\)/g, "authentic professional products"],
  [/(authentic professional products) and clean/g, "$1 and clean"],
  [/(premium international products) \(like [^)]*\)/g, "premium professional products"],
  [/Top-branded products \([^)]*\)/g, "Premium professional products"],
  [/(?:luxury|top international|international) brands \([^)]*\)/g, "premium professional products"],
  // ── "brands like X, Y and Z" ──
  [
    /(?:100% genuine )?premium luxury brands like [^.]*?(?=\.|,| to )/g,
    "100% genuine premium professional products",
  ],
  [
    /authentic, high-end international brands like [^.]*?(?= to )/g,
    "authentic, high-end professional products",
  ],
  [
    /premium, 100% authentic international brands such as [^.]*?(?= to )/g,
    "premium, 100% authentic professional products",
  ],
  [/100% genuine MAC, Huda Beauty & Smashbox/g, "100% genuine professional products"],
  [/100% genuine MAC, Huda Beauty & NARS products/g, "100% genuine professional products"],
  [/Branded cosmetics - [^<.]*? - for/g, "Professional-grade cosmetics for"],
  [
    /Branded cosmetics[^<]*?(?=<\/li>)/g,
    "Professional-grade cosmetics for a long-lasting flawless finish.",
  ],
  // ── hair ──
  [/L['’]?Or[eé]al Mythic Oil Deep Nourishing Spa/gi, "Deep Nourishing Oil Spa"],
  [/Matrix Biolage /g, ""],
  [/Olaplex /g, ""],
  [/ \(Loreal\)/gi, ""],
  [/ \( ?Matrix\)/gi, ""],
  [/Loreal & Matrix Hair Spas/gi, "premium Hair Spas"],
  [/L['’]?Or[eé]al keratin/gi, "keratin"],
  // ── Rica wax ──
  [/Italian Rica liposoluble/gi, "liposoluble"],
  [/Rica Italian Wax/gi, "liposoluble wax"],
  [/Rica Peel-Off/g, "Peel-Off"],
  [/Rica Roll-on/g, "Roll-on"],
  [/Rica White Chocolate/g, "White Chocolate"],
  [/Rica Aloe Vera/g, "Aloe Vera"],
  [/Rica Liposoluble/g, "Liposoluble"],
  [/Rica Wax/g, "Premium Wax"],
  [/\bRica wax\b/g, "Premium wax"],
  [/\(Rica\)/g, "(Premium Wax)"],
  [/\(rica\)/g, "(premium wax)"],
  [
    /\brica waxing/gi,
    (m: string) => (m[0] === "R" ? "Premium waxing" : "premium waxing"),
  ] as unknown as [RegExp, string],
  [/\bRica\b/g, "Premium"],
  [/\brica\b/g, "premium"],
  // ── O3+ / Cheryl's / Sara / FYC / Lotus ──
  [/O3\+ products/g, "Our products"],
  [/O3\+ Manicure/g, "Brightening Manicure"],
  [/O3\+ /g, ""],
  [/\bO3 facial/gi, "Facial"],
  [/Cheryl['’]s Cosmeceuticals/g, "Cosmeceutical"],
  [/Cheryl['’]s /g, ""],
  [/\bSara (?=Oxy|Crystal)/g, ""],
  [/Jelly \(FYC Professional\)/g, "Jelly (Professional)"],
  [/\bFYC /g, ""],
  [/\bLotus (?=Radiant|Professional|white)/gi, ""],
  // ── makeup brands left inside parentheses / lists ──
  [/Temptu /g, ""],
  [
    / \((?:MAC\/PAC, )?(?:MAC Studio Fix, Bobbi Brown, Kryolan|Huda Beauty, Dyson Hair Styling)\)/g,
    "",
  ],
  [/\(MAC\/PAC, /g, "("],
  [/ \((?:MAC\/Huda)\)/g, ""],
];

function cleanStr(s: string): string {
  let out = s;
  for (const [re, rep] of RULES) out = out.replace(re, rep as string);
  if (out === s) return s; // untouched text stays byte-identical
  return out
    .replace(/[ 	]{2,}/g, " ")
    .replace(/ ,/g, ",")
    .replace(/\( /g, "(");
}
function deep(v: unknown): unknown {
  if (typeof v === "string") return cleanStr(v);
  if (Array.isArray(v)) return v.map(deep);
  if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype)
    return Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, deep(x)]));
  return v;
}

const SKIP = new Set([
  "id",
  "slug",
  "image",
  "photo",
  "legacySlug",
  "portfolio",
  "serviceId",
  "cityId",
  "name_",
  "landmarks",
  "url",
  "canonicalUrl",
]);
type Row = Record<string, unknown>;
let changed = 0;
const samples: string[] = [];

async function pass(
  label: string,
  rows: Row[],
  key: (r: Row) => object,
  update: (where: object, data: object) => Promise<unknown>,
  skipFields: string[] = []
) {
  let n = 0;
  for (const r of rows) {
    const data: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r)) {
      if (SKIP.has(k) || skipFields.includes(k) || v == null || v instanceof Date) continue;
      if (typeof v !== "string" && typeof v !== "object") continue;
      const nv = deep(v);
      if (JSON.stringify(nv) !== JSON.stringify(v)) {
        data[k] = nv;
        if (typeof v === "string" && samples.filter((x) => x.startsWith(label + ".")).length < 2)
          samples.push(
            `${label}.${k}: ${v.slice(0, 110)}\n      → ${(nv as string).slice(0, 110)}`
          );
      }
    }
    if (Object.keys(data).length) {
      n++;
      if (APPLY) await update(key(r), data);
    }
  }
  changed += n;
  console.log(`${label}: ${n} rows ${APPLY ? "updated" : "would change"}`);
}

const j = (x: unknown) => x as never;
await pass(
  "Service",
  await prisma.service.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.service.update({ where: j(w), data: j(d) })
);
await pass(
  "ServiceVariant",
  await prisma.serviceVariant.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.serviceVariant.update({ where: j(w), data: j(d) })
);
await pass(
  "ServiceAddon",
  await prisma.serviceAddon.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.serviceAddon.update({ where: j(w), data: j(d) })
);
await pass(
  "Package",
  await prisma.package.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.package.update({ where: j(w), data: j(d) })
);
await pass(
  "Pro",
  await prisma.pro.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.pro.update({ where: j(w), data: j(d) }),
  ["name"]
);
await pass(
  "Category",
  await prisma.category.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.category.update({ where: j(w), data: j(d) })
);
await pass(
  "SubCategory",
  await prisma.subCategory.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.subCategory.update({ where: j(w), data: j(d) })
);
await pass(
  "ServiceCity",
  await prisma.serviceCity.findMany(),
  (r) => ({ serviceId_cityId: { serviceId: r.serviceId, cityId: r.cityId } }),
  (w, d) => prisma.serviceCity.update({ where: j(w), data: j(d) })
);
await pass(
  "Area",
  await prisma.area.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.area.update({ where: j(w), data: j(d) }),
  ["name"]
);
await pass(
  "Testimonial",
  await prisma.testimonial.findMany(),
  (r) => ({ id: r.id }),
  (w, d) => prisma.testimonial.update({ where: j(w), data: j(d) })
);

console.log("\nSAMPLES\n" + samples.join("\n"));
console.log(`\nTOTAL rows ${APPLY ? "updated" : "to change"}: ${changed}`);
process.exit(0);
