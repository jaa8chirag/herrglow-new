import type { Metadata } from "next";
import {
  CalendarCheck2,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { prisma } from "@herrglow/db";
import { Container, Section, SectionHeading } from "@herrglow/ui";
import { BookingForm } from "@/components/BookingForm";
import { Breadcrumbs } from "@/components/parts";
import { ProcessSteps } from "@/components/services/blocks";
import { getLiveCities, getSettings } from "@/lib/data";
import { parsePriceRange } from "@/lib/price-range";
import { buildMetadata } from "@/lib/seo/metadata";
import { telLink, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Book Appointment at Home | HerrGlow Luxury Salon",
  description:
    "Book a verified female makeup artist or beautician at your home in Delhi, Noida, or Greater Noida. Clear upfront pricing, 10% slot advance, and zero travel charges.",
  path: "/book",
});

const num = (v: unknown) => (v == null ? null : Number(v));

export default async function BookPage(props: PageProps<"/book">) {
  const sp = await props.searchParams;
  const serviceSlug = Array.isArray(sp.service) ? sp.service[0] : sp.service;
  const packageSlug = Array.isArray(sp.package) ? sp.package[0] : sp.package;
  const citySlug = Array.isArray(sp.city) ? sp.city[0] : sp.city;
  const variantParam = Array.isArray(sp.variant) ? sp.variant[0] : sp.variant;

  const [cities, settings, preselectedSvc, preselectedPkg] = await Promise.all([
    getLiveCities(),
    getSettings(),
    serviceSlug
      ? prisma.service.findFirst({
          where: { slug: serviceSlug, status: "ACTIVE", mergedIntoId: null },
          include: {
            variants: { orderBy: { sortOrder: "asc" } },
            addons: { orderBy: { sortOrder: "asc" } },
          },
        })
      : null,
    packageSlug
      ? prisma.package.findFirst({
          where: { slug: packageSlug, status: "ACTIVE" },
          select: { slug: true, title: true, offerPrice: true, price: true },
        })
      : null,
  ]);

  const validCity = cities.some((c) => c.slug === citySlug) ? citySlug : undefined;
  const wa = whatsappLink(settings.whatsappNumber || "9319260069");
  const tel = telLink(settings.contactPhone || "+919319260069");

  const resolvedVariant =
    preselectedSvc && variantParam
      ? preselectedSvc.variants.find((v) => v.name.toLowerCase() === variantParam.toLowerCase())
          ?.name
      : undefined;

  return (
    <>
      <Section className="bg-gradient-to-b from-blush-100/80 via-blush-50/40 to-ivory pt-8 pb-16">
        <Container>
          <Breadcrumbs items={[{ name: "Book Appointment", path: "/book" }]} />

          <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1fr_1.15fr]">
            {/* Left Info & Reassurance Panel */}
            <div className="order-2 space-y-7 lg:order-1">
              <SectionHeading
                as="h1"
                eyebrow="Doorstep Booking"
                title="Book Your Luxury Home Appointment"
                intro="Reserve a background-verified female makeup artist or beautician at your doorstep in Delhi, Noida, or Greater Noida in 4 quick steps."
              />

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                  <ShieldCheck className="size-5 text-emerald-600 mb-2" />
                  <h2 className="font-serif text-base font-bold text-plum-950">
                    100% Female Verified
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                    Every specialist is identity-checked, skilled, and trained in home hygiene.
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                  <Wallet className="size-5 text-emerald-600 mb-2" />
                  <h2 className="font-serif text-base font-bold text-plum-950">
                    10% Advance · 100% Refund
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                    Pay 90% only after your service is completed cleanly to your satisfaction.
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                  <Sparkles className="size-5 text-gold-500 mb-2" />
                  <h2 className="font-serif text-base font-bold text-plum-950">
                    Authentic Products &amp; Kits
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                    Salon-grade products, liposoluble wax &amp; sealed disposables.
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4 shadow-2xs">
                  <Clock className="size-5 text-rose-600 mb-2" />
                  <h2 className="font-serif text-base font-bold text-plum-950">
                    Free 2-Hour Reschedule
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                    Zero travel fees anywhere in our served sectors, plus flexible slot updates.
                  </p>
                </div>
              </div>

              {/* Direct Coordinator Support */}
              <div className="rounded-3xl border border-line bg-white/90 p-5 sm:p-6 shadow-soft space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
                  <CalendarCheck2 className="size-4" />
                  <span>Need help choosing or booking for a group?</span>
                </div>
                <p className="text-xs sm:text-sm text-ink-soft">
                  Talk directly with our beauty coordinator for bridal trials, multi-person family
                  bookings, or urgent same-day availability across{" "}
                  {cities.map((c) => c.name).join(", ")}.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-soft hover:bg-[#1f8f4e] transition"
                    >
                      <MessageCircle className="size-4" />
                      WhatsApp Coordinator
                    </a>
                  )}
                  {tel && (
                    <a
                      href={tel}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-blush-50 px-4 py-2 text-xs font-bold text-plum-950 hover:bg-blush-100 transition"
                    >
                      <Phone className="size-4 text-rose-700" />
                      Call +91 9319260069
                    </a>
                  )}
                  <Link
                    href="/services"
                    className="inline-flex items-center rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-plum-900 hover:bg-blush-50 transition"
                  >
                    Browse All Services →
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Interactive Booking Form */}
            <div className="order-1 min-w-0 lg:order-2">
              <BookingForm
                cities={cities}
                defaultCity={validCity}
                defaultVariant={resolvedVariant}
                sourcePath="/book"
                whatsappNumber={settings.whatsappNumber ?? undefined}
                enquiry={!preselectedSvc && !preselectedPkg}
                heading={
                  preselectedSvc
                    ? `Book ${preselectedSvc.title}`
                    : preselectedPkg
                      ? `Book ${preselectedPkg.title}`
                      : "Complete your booking"
                }
                service={
                  preselectedSvc
                    ? {
                        slug: preselectedSvc.slug,
                        title: preselectedSvc.title,
                        price: num(preselectedSvc.offerPrice ?? preselectedSvc.price),
                        ranged: !!parsePriceRange(preselectedSvc.priceLabel),
                        variants: preselectedSvc.variants.map((v) => ({
                          name: v.name,
                          price: num(v.offerPrice ?? v.price),
                        })),
                        addons: preselectedSvc.addons.map((a) => ({
                          name: a.name,
                          price: num(a.price),
                        })),
                      }
                    : undefined
                }
                packageItem={
                  preselectedPkg
                    ? {
                        slug: preselectedPkg.slug,
                        title: preselectedPkg.title,
                        price: num(preselectedPkg.offerPrice ?? preselectedPkg.price),
                      }
                    : undefined
                }
              />
            </div>
          </div>
        </Container>
      </Section>

      <ProcessSteps />
    </>
  );
}
