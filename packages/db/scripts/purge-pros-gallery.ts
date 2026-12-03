/** Deletes ALL beauticians (with their private data, services, coverage) and ALL gallery items.
 *  Leads that pointed at a beautician stay, just unassigned. Writes a JSON backup first.
 *  Usage: tsx scripts/purge-pros-gallery.ts [--apply]   (default is a dry run) */
import { writeFileSync } from "node:fs";
import { syncPages } from "@herrglow/core";
import { prisma } from "../src";

const APPLY = process.argv.includes("--apply");
const pros = await prisma.pro.findMany({
  include: { private: true, services: true, coverage: true },
});
const gallery = await prisma.galleryItem.findMany();
const assigned = await prisma.lead.count({ where: { proId: { not: null } } });
console.log({ pros: pros.length, gallery: gallery.length, leadsAssignedToPros: assigned });

if (!APPLY) {
  console.log("DRY RUN: nothing changed. Re-run with --apply.");
} else {
  const file = `${process.env.BACKUP_DIR ?? "."}/pros-gallery-backup-${new Date().toISOString().slice(0, 10)}.json`;
  writeFileSync(file, JSON.stringify({ pros, gallery }));
  console.log("backup written:", file);
  await prisma.$transaction([
    prisma.lead.updateMany({ where: { proId: { not: null } }, data: { proId: null } }),
    prisma.pro.deleteMany({}),
    prisma.galleryItem.deleteMany({}),
    prisma.page.deleteMany({ where: { type: "PRO" } }),
  ]);
  await syncPages();
  console.log("done");
}
await prisma.$disconnect();
