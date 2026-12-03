/**
 * One-off: copy registration details from approved ProApplication rows onto ProPrivate
 * for artists approved before those columns existed. Only fills empty fields.
 */
import { prisma } from "../src";

const apps = await prisma.proApplication.findMany({ where: { proId: { not: null } } });
let n = 0;
for (const a of apps) {
  const cur = await prisma.proPrivate.findUnique({ where: { proId: a.proId! } });
  const fill = {
    artistType: cur?.artistType ?? a.artistType,
    parlourName: cur?.parlourName ?? a.parlourName,
    parlourAddress: cur?.parlourAddress ?? a.parlourAddress,
    portfolioUrl: cur?.portfolioUrl ?? a.portfolioUrl,
    idProofKey: cur?.idProofKey ?? a.idProofKey,
    servicesText: cur?.servicesText ?? a.servicesText,
    applicationMessage: cur?.applicationMessage ?? a.message,
    applicationId: cur?.applicationId ?? a.id,
    categories: cur?.categories?.length ? cur.categories : a.categories,
    phone: cur?.phone ?? a.phone,
    email: cur?.email ?? a.email,
    serviceAreasText: cur?.serviceAreasText ?? a.city,
    travelRadius: cur?.travelRadius ?? a.travelRadius,
    latitude: cur?.latitude ?? a.latitude,
    longitude: cur?.longitude ?? a.longitude,
    ...(!cur?.locationUpdatedAt && (cur?.latitude ?? a.latitude) != null
      ? { locationUpdatedAt: a.createdAt, locationSource: "registration" }
      : {}),
  };
  await prisma.proPrivate.upsert({
    where: { proId: a.proId! },
    update: fill,
    create: { proId: a.proId!, ...fill },
  });
  n++;
}
console.log(`Backfilled ${n} artists from ${apps.length} applications`);
process.exit(0);
