/** Exports the public content (catalog, locations, blogs…) from the current DB to content-export.json.
 *  Never exports leads, customers, pros, admin users or logs. */
import { writeFileSync } from "node:fs";
import { prisma } from "../src";

const out = {
  category: await prisma.category.findMany(),
  subCategory: await prisma.subCategory.findMany(),
  service: await prisma.service.findMany(),
  serviceVariant: await prisma.serviceVariant.findMany(),
  serviceAddon: await prisma.serviceAddon.findMany(),
  package: await prisma.package.findMany(),
  packageService: await prisma.packageService.findMany(),
  city: await prisma.city.findMany(),
  categoryCity: await prisma.categoryCity.findMany(),
  area: await prisma.area.findMany(),
  areaNearby: await prisma.areaNearby.findMany(),
  serviceCity: await prisma.serviceCity.findMany(),
  blog: await prisma.blog.findMany(),
  testimonial: await prisma.testimonial.findMany(),
  galleryItem: await prisma.galleryItem.findMany(),
  redirect: await prisma.redirect.findMany(),
};
const file = process.argv[2] ?? "content-export.json";
writeFileSync(file, JSON.stringify(out));
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(16), v.length);
console.log("written", file);
await prisma.$disconnect();
