import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { asFaqs, findPage, getCategoryExtras, urls, type Faq } from "@herrglow/core";
import { Carousel, Container, Section, SectionHeading } from "@herrglow/ui";
import { BookingForm } from "@/components/BookingForm";
import { Breadcrumbs, FaqList, Html, ProCard, ServiceCard, stripTags } from "@/components/parts";
import { CATEGORY_COPY } from "@/lib/copy";
import {
  getAreaPage,
  getCategoryCity,
  getCategoryPage,
  getCityHub,
  getLiveCities,
  getMediaKeys,
  getServiceCity,
} from "@/lib/data";
import { realImage } from "@/lib/media";
import { CategoryView } from "@/components/services/CategoryView";
import {
  HomeSetupGuide,
  Included,
  ProcessSteps,
  SafetyHygienePromise,
} from "@/components/services/blocks";
import { AreaView, CityHubView } from "@/components/location/views";
import { PageHero } from "@/components/page/PageHero";
import { ArtistCard } from "@/components/page/ArtistCard";
import { JsonLd, faqLd, serviceLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 600;

/**
 * One root route for every top-level URL. The Page table (synced from the planner) is the source of truth:
 * if there is no Page row the URL does not exist (404). Types: CATEGORY, CITY, AREA, SERVICE_CITY.
 */
async function resolve(slug: string) {
  const doubled = /^salon-at-home-at-home-([a-z0-9-]+)$/i.exec(slug);
  if (doubled) {
    redirect(`/salon-at-home-${doubled[1]!.toLowerCase()}`);
  }
  const cat = await getCategoryPage(slug);
  if (cat) {
    redirect(`/services/${slug}`);
  }
  const page = await findPage(`/${slug}`);
  if (!page) return null;
  return page;
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await resolve(slug);
  if (!page) return {};
  const path = `/${slug}`;
  const indexable = page.isIndexable;

  if (page.type === "CATEGORY") {
    const copy = CATEGORY_COPY[slug];
    const cat = await getCategoryPage(slug);
    if (!cat) return {};
    return buildMetadata({
      title: copy?.title ?? `${cat.name} at Home`,
      description: copy?.description ?? `Book ${cat.name.toLowerCase()} services at home.`,
      path,
      indexable,
    });
  }
  if (page.type === "CATEGORY_CITY") {
    const [catSlug, citySlug] = page.entityId!.split("|");
    const d = await getCategoryCity(catSlug!, citySlug!);
    if (!d) return {};
    return buildMetadata({
      title: `${d.category.name} at Home in ${d.city.name}`,
      description: `Book ${d.category.name.toLowerCase()} at home in ${d.city.name} by ${d.pros.length} verified female artists across ${d.city.areas.length} areas. Clear prices and sanitized kits.`,
      path,
      indexable,
    });
  }
  if (page.type === "CITY") {
    const hub = await getCityHub(page.entityId!);
    if (!hub) return {};
    const n = hub.pros.length;
    return buildMetadata({
      title: `Makeup Artist at Home in ${hub.city.name}`,
      description: `Book one of ${n} verified makeup artists and beauticians at home in ${hub.city.name}. Bridal, party and salon services across ${hub.city.areas.length} areas.`,
      path,
      indexable,
    });
  }
  if (page.type === "AREA") {
    const a = await getAreaPage(page.entityId!);
    if (!a) return {};
    return buildMetadata({
      title: a.area.seoTitle || `Makeup Artist in ${a.area.name}, ${a.area.city.name}`,
      description:
        a.area.seoDescription ||
        `Makeup artists and beauticians at home in ${a.area.name}, ${a.area.city.name}. Bridal, party and salon services near ${a.area.landmarks.slice(0, 2).join(" and ")}.`,
      path,
      indexable,
    });
  }
  if (page.type === "SERVICE_CITY") {
    const [svcSlug, citySlug] = page.entityId!.split("|");
    const d = await getServiceCity(svcSlug!, citySlug!);
    if (!d) return {};
    return buildMetadata({
      title: `${d.row.service.title} in ${d.row.city.name}`,
      description: `${d.row.service.title} at home in ${d.row.city.name} by ${d.pros.length} verified artists. See prices, areas covered and book online.`,
      path,
      indexable,
    });
  }
  return {};
}

export default async function RootSlugPage(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  const page = await resolve(slug);
  if (!page) notFound();
  const cities = await getLiveCities();
  const path = `/${slug}`;

  /* ───────── Category ───────── */
  if (page.type === "CATEGORY") {
    const cat = await getCategoryPage(slug);
    if (!cat) notFound();
    const copy = CATEGORY_COPY[slug];
    const [keys, extras] = await Promise.all([getMediaKeys(), getCategoryExtras(cat.id)]);
    const prices = cat.services
      .flatMap((x) => [x.offerPrice ?? x.price, ...x.variants.map((v) => v.offerPrice ?? v.price)])
      .map((n) => (n == null ? NaN : Number(n)))
      .filter((n) => n > 0);
    return (
      <CategoryView
        path={path}
        slug={slug}
        name={cat.name}
        h1={copy?.h1 ?? `${cat.name} at Home`}
        intro={copy?.intro}
        cities={cities}
        heroImage={realImage(keys, cat.services.find((x) => realImage(keys, x.image))?.image)}
        services={cat.services.map((x) => ({ ...x, category: { name: cat.name, slug: cat.slug } }))}
        packages={extras.packages.map((p) => ({
          slug: p.slug,
          title: p.title,
          image: realImage(keys, p.image),
          price: p.price == null ? null : Number(p.price),
          offerPrice: p.offerPrice == null ? null : Number(p.offerPrice),
          short: p.shortDescription,
        }))}
        priceRange={prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null}
      />
    );
  }

  /* ───────── Category × city ───────── */
  if (page.type === "CATEGORY_CITY") {
    const [catSlug, citySlug] = page.entityId!.split("|");
    const [d, keys] = await Promise.all([getCategoryCity(catSlug!, citySlug!), getMediaKeys()]);
    if (!d) notFound();
    const { category, city, pros, proPageSlugs, serviceCityPageSlugs, areaPageSlugs } = d;
    const copy = CATEGORY_COPY[category.slug];
    const cityNotes: Record<string, string> = {
      delhi: `Avoid Delhi traffic and crowded salon waitlists across South Delhi, Dwarka, Rohini, Pitampura, Lajpat Nagar & East Delhi. Our verified female professionals reach your home, hotel, or farmhouse venue with sanitized tools and authentic brands.`,
      noida: `Enjoy five-star doorstep ${category.name.toLowerCase()} inside Noida's gated high-rise societies and sectors—from Sector 18, 50, and 62 to Expressway sectors 75, 76, 104, 128, 137, and 150 with zero travel surcharge.`,
      "greater-noida": `Skip driving to Sector 18 or Delhi—get dedicated local specialists stationed in Gaur City 1 & 2, Noida Extension (Techzone 4), Pari Chowk, Alpha/Beta/Gamma Sectors, and Jaypee Greens with transparent local pricing.`,
    };
    const heroImg = realImage(keys, category.services.find((x) => realImage(keys, x.image))?.image);
    const prices = category.services
      .flatMap((x) => [
        x.cities[0]?.priceOverride ?? x.offerPrice ?? x.price,
        ...x.variants.map((v) => v.offerPrice ?? v.price),
      ])
      .map((n) => (n == null ? NaN : Number(n)))
      .filter((n) => Number.isFinite(n) && n > 0);
    const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
    const faqs: Faq[] = [
      ...(prices.length
        ? [
            {
              question: `How much does ${category.name.toLowerCase()} at home in ${city.name} cost?`,
              answer: `Prices in ${city.name} start from ${fmt(Math.min(...prices))}${Math.max(...prices) > Math.min(...prices) ? ` and go up to ${fmt(Math.max(...prices))}` : ""}, including travel and sanitized kits.`,
            },
          ]
        : []),
      {
        question: `Do your artists provide ${category.name.toLowerCase()} at home across ${city.name}?`,
        answer: `Yes. ${pros.length} verified female artists currently cover ${city.areas.length} areas in ${city.name} with doorstep service and zero travel fees.`,
      },
      {
        question: `Which areas of ${city.name} do you cover?`,
        answer: `We cover ${city.areas
          .slice(0, 10)
          .map((a) => a.name)
          .join(
            ", "
          )}${city.areas.length > 10 ? ` and ${city.areas.length - 10} more areas` : ""} in ${city.name}.`,
      },
    ];
    return (
      <>
        <JsonLd data={faqLd(faqs)!} />
        <PageHero
          crumbs={[
            { name: category.name, path: urls.category(category.slug) },
            { name: city.name, path },
          ]}
          eyebrow={city.name}
          title={
            <>
              {category.name} at Home in {city.name}
            </>
          }
          intro={
            copy?.intro ??
            `Verified doorstep ${category.name.toLowerCase()} across ${city.name}. Clear pricing, authentic products, and zero travel charges.`
          }
          image={{
            src: heroImg,
            alt: `${category.name} at home in ${city.name}`,
            kind: category.slug,
            seedKey: `${category.slug}-${city.slug}`,
          }}
        />
        <Section className="pt-8">
          <Container>
            <SectionHeading
              eyebrow={city.name}
              title={`${category.name} services in ${city.name}`}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {category.services.map((x) => {
                const override = x.cities[0]?.priceOverride;
                return (
                  <div key={x.id} className="flex flex-col">
                    <ServiceCard
                      s={{
                        ...x,
                        offerPrice: override ?? x.offerPrice,
                        category: { name: category.name, slug: category.slug },
                      }}
                    />
                    {serviceCityPageSlugs.has(x.slug) && (
                      <Link
                        href={urls.serviceCity(x.slug, city.slug)}
                        className="mt-2 inline-block text-sm text-rose-700 underline underline-offset-4"
                      >
                        {x.title} in {city.name} →
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </Container>
        </Section>
        {pros.length > 0 && (
          <Section tone="blush">
            <Container>
              <SectionHeading eyebrow="Artists" title={`Verified artists in ${city.name}`} />
              <Carousel dots label="Artists" itemClassName="basis-[72%] sm:basis-1/3 lg:basis-1/4">
                {pros.slice(0, 12).map((p) => (
                  <ArtistCard
                    key={p.slug}
                    a={{
                      slug: p.slug,
                      name: p.name,
                      photo: realImage(keys, p.photo),
                      specialization: p.specialization,
                      years: p.experienceYears,
                      city: city.name,
                      linked: proPageSlugs.has(p.slug),
                      kind: p.providerType === "MAKEOVER_ARTIST" ? "Makeup artist" : "Beautician",
                    }}
                  />
                ))}
              </Carousel>
            </Container>
          </Section>
        )}
        <Section>
          <Container className="space-y-10">
            <div className="grid gap-8 lg:grid-cols-2 items-start">
              <div className="rounded-3xl border border-line bg-white p-6 sm:p-8 shadow-soft space-y-4">
                <span className="inline-flex rounded-full bg-blush-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-700">
                  {city.name} Doorstep Guide
                </span>
                <h2 className="font-serif text-2xl font-bold text-plum-950">
                  Why Book {category.name} at Home in {city.name}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-ink-soft">
                  {cityNotes[city.slug] ??
                    `Get verified female beauticians and makeup artists at your doorstep across ${city.name} with authentic products and transparent pricing.`}
                </p>
                {city.areas.filter((a) => a.slug !== city.slug).length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-plum-900 mb-2.5">
                      Areas Covered in {city.name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {city.areas
                        .filter((a) => a.slug !== city.slug)
                        .slice(0, 14)
                        .map((a) =>
                          areaPageSlugs.has(a.slug) ? (
                            <Link
                              key={a.slug}
                              href={urls.area(a.slug)}
                              className="rounded-full border border-plum-700/20 bg-blush-50/70 px-3.5 py-1.5 text-xs font-medium text-plum-800 hover:bg-blush-100 transition"
                            >
                              {a.name}
                            </Link>
                          ) : (
                            <span
                              key={a.slug}
                              className="rounded-full bg-blush-50 px-3.5 py-1.5 text-xs text-ink-soft"
                            >
                              {a.name}
                            </span>
                          )
                        )}
                    </div>
                  </div>
                )}
              </div>
              <SafetyHygienePromise />
            </div>
            <div className="mx-auto max-w-3xl pt-2">
              <SectionHeading eyebrow="FAQ" title={`${category.name} in ${city.name}: FAQs`} />
              <FaqList faqs={faqs} />
            </div>
          </Container>
        </Section>
        {cities.length > 1 && (
          <Section tone="blush" className="py-10">
            <Container className="text-center">
              <h3 className="font-serif text-lg font-bold text-plum-950">
                Explore {category.name} in other Delhi NCR cities
              </h3>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {cities.map((c) => (
                  <Link
                    key={c.slug}
                    href={urls.categoryCity(category.slug, c.slug)}
                    className="rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-plum-900 shadow-soft transition hover:border-plum-700 hover:bg-blush-50"
                  >
                    {category.name} in {c.name}
                  </Link>
                ))}
              </div>
            </Container>
          </Section>
        )}
        <section className="section-dark py-16 sm:py-20">
          <Container className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                Book now
              </p>
              <h2 className="mt-3 text-ivory">
                Book {category.name.toLowerCase()} in {city.name}
              </h2>
              <div className="gold-rule my-5 w-24" />
              <p className="max-w-md text-lg text-blush-100">
                Pick your preferred service and date. We confirm a verified female artist in{" "}
                {city.name} near you.
              </p>
            </div>
            <BookingForm
              cities={cities}
              defaultCity={city.slug}
              sourcePath={path}
              enquiry
              heading={`Book ${category.name.toLowerCase()} in ${city.name}`}
            />
          </Container>
        </section>
      </>
    );
  }

  /* ───────── City hub ───────── */
  if (page.type === "CITY") {
    const [hub, keys] = await Promise.all([getCityHub(page.entityId!), getMediaKeys()]);
    if (!hub) notFound();
    const { city, pros, services, areaPageSlugs, proPageSlugs, serviceCityPageSlugs } = hub;
    const withPage = city.areas.filter((a) => areaPageSlugs.has(a.slug));
    const textOnly = city.areas.filter((a) => !areaPageSlugs.has(a.slug) && a.slug !== city.slug);
    const faqs: Faq[] = [
      {
        question: `Do you offer makeup artists at home in ${city.name}?`,
        answer: `Yes. ${pros.length} verified artists and beauticians currently cover ${city.areas.length} areas of ${city.name}, and they come to your home or venue.`,
      },
      {
        question: `Which areas of ${city.name} do you serve?`,
        answer: `We serve ${city.areas
          .slice(0, 12)
          .map((a) => a.name)
          .join(
            ", "
          )}${city.areas.length > 12 ? ` and ${city.areas.length - 12} more areas` : ""}. Enter your area while booking to confirm coverage.`,
      },
      {
        question: `How do I book in ${city.name}?`,
        answer:
          "Choose a service, share your area and preferred date, and we confirm an available artist near you.",
      },
    ];
    return (
      <CityHubView
        city={{ slug: city.slug, name: city.name }}
        path={urls.cityHub(city.slug)}
        cities={cities}
        faqs={faqs}
        areaCount={city.areas.length}
        services={services.map((x) => ({ ...x, category: x.category }))}
        withPage={withPage}
        textOnly={textOnly}
        serviceCityPages={serviceCityPageSlugs}
        artists={pros.map((p) => ({
          slug: p.slug,
          name: p.name,
          photo: realImage(keys, p.photo),
          specialization: p.specialization,
          years: p.experienceYears,
          city: city.name,
          linked: proPageSlugs.has(p.slug),
          kind: p.providerType === "MAKEOVER_ARTIST" ? "Makeup artist" : "Beautician",
        }))}
      />
    );
  }

  /* ───────── Service × city ───────── */
  if (page.type === "SERVICE_CITY") {
    const [svcSlug, citySlug] = page.entityId!.split("|");
    const [d, keys] = await Promise.all([getServiceCity(svcSlug!, citySlug!), getMediaKeys()]);
    if (!d) notFound();
    const { row, pros, proPageSlugs, cityAreas, areaPageSlugs, related } = d;
    const faqs = asFaqs(row.faqs);
    const svc = row.service;
    const cityPrice = row.priceOverride ?? svc.offerPrice ?? svc.price;
    const prices = [cityPrice, ...svc.variants.map((v) => v.offerPrice ?? v.price)]
      .map((n) => (n == null ? NaN : Number(n)))
      .filter((n) => n > 0);
    const minPrice = prices.length ? Math.min(...prices) : null;
    const features = (svc.features ?? "")
      .split(/\r?\n|;|•/)
      .map((f) => f.trim())
      .filter(Boolean);
    const includedList = features.length ? features : svc.whatsIncluded;

    return (
      <>
        <JsonLd
          data={serviceLd({
            name: `${svc.title} in ${row.city.name}`,
            description: stripTags(row.localContent).slice(0, 300),
            path,
            category: svc.category.name,
            price: minPrice,
            areaServed: [row.city.name],
          })}
        />
        {faqLd(faqs) && <JsonLd data={faqLd(faqs)!} />}
        <PageHero
          crumbs={[
            { name: row.city.name, path: urls.cityHub(row.city.slug) },
            { name: svc.category.name, path: urls.categoryCity(svc.category.slug, row.city.slug) },
            { name: `${svc.title} in ${row.city.name}`, path },
          ]}
          eyebrow={`${svc.category.name} · ${row.city.name}`}
          title={
            <>
              {svc.title} in {row.city.name}
            </>
          }
          intro={`Doorstep ${svc.title.toLowerCase()} in ${row.city.name}${minPrice ? ` starting at ₹${Math.round(minPrice).toLocaleString("en-IN")}` : ""}${svc.duration ? ` · ${svc.duration}` : ""}. 100% verified female pros & zero travel charges.`}
          image={{
            src: realImage(keys, svc.image),
            alt: `${svc.title} at home in ${row.city.name}`,
            kind: svc.category.slug,
            seedKey: svc.slug,
          }}
        />
        <Section className="py-10">
          <Container className="grid gap-10 lg:grid-cols-[1.45fr_1fr]">
            <div className="space-y-10 min-w-0">
              <Html html={row.localContent ?? ""} />

              {includedList.length > 0 && <Included items={includedList} />}

              {svc.variants.length > 0 && (
                <div className="rounded-3xl border border-line/80 bg-white p-6 sm:p-7 shadow-soft">
                  <h2 className="font-serif text-2xl font-bold text-plum-950">
                    {svc.title} Options &amp; Pricing in {row.city.name}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-ink-soft">
                    Transparent {row.city.name} doorstep rates with zero hidden travel or
                    convenience fees.
                  </p>
                  <div className="mt-5 divide-y divide-line/60">
                    {svc.variants.map((v) => {
                      const p = Number(v.offerPrice ?? v.price ?? 0);
                      const reg = Number(v.price ?? 0);
                      return (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-3.5"
                        >
                          <div>
                            <p className="font-medium text-plum-950">{v.name}</p>
                            {v.duration && (
                              <p className="text-xs text-ink-soft">Duration: {v.duration}</p>
                            )}
                          </div>
                          {p > 0 && (
                            <div className="text-right">
                              <span className="font-bold text-plum-950">
                                ₹{Math.round(p).toLocaleString("en-IN")}
                              </span>
                              {reg > p && (
                                <s className="ml-2 text-xs text-ink-soft">
                                  ₹{Math.round(reg).toLocaleString("en-IN")}
                                </s>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {(svc.suitableFor || svc.aftercareTips.length > 0) && (
                <div className="rounded-3xl border border-line bg-blush-50/60 p-6 sm:p-7 space-y-4">
                  {svc.suitableFor && (
                    <div>
                      <h3 className="font-serif text-lg font-bold text-plum-950">
                        Best Suited For
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">{svc.suitableFor}</p>
                    </div>
                  )}
                  {svc.aftercareTips.length > 0 && (
                    <div>
                      <h3 className="font-serif text-lg font-bold text-plum-950">
                        Aftercare Tips for Lasting Results
                      </h3>
                      <ul className="mt-2 list-disc pl-5 space-y-1.5 text-sm text-ink-soft">
                        {svc.aftercareTips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <SafetyHygienePromise />
              <HomeSetupGuide />

              {cityAreas.length > 0 && (
                <div className="rounded-3xl border border-line bg-white p-6 sm:p-7 shadow-soft">
                  <h2 className="font-serif text-2xl font-bold text-plum-950">
                    Areas Covered for {svc.title} in {row.city.name}
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    Available across residential sectors, gated societies, and event venues in{" "}
                    {row.city.name}.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {cityAreas.map((a) =>
                      areaPageSlugs.has(a.slug) ? (
                        <Link
                          key={a.slug}
                          href={urls.area(a.slug)}
                          className="rounded-full border border-plum-700/20 bg-blush-50/70 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-plum-800 hover:bg-blush-100 transition"
                        >
                          {a.name}
                        </Link>
                      ) : (
                        <span
                          key={a.slug}
                          className="rounded-full bg-blush-50 px-3.5 py-1.5 text-xs sm:text-sm text-ink-soft"
                        >
                          {a.name}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}

              <p className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
                <Link
                  className="text-rose-700 underline underline-offset-4"
                  href={urls.service(svc.slug, svc.category.slug)}
                >
                  Full details and options for {svc.title}
                </Link>
                <Link
                  className="text-rose-700 underline underline-offset-4"
                  href={urls.cityHub(row.city.slug)}
                >
                  All services in {row.city.name}
                </Link>
              </p>
            </div>
            <div className="lg:sticky lg:top-28 lg:self-start">
              <BookingForm
                cities={cities}
                defaultCity={row.city.slug}
                sourcePath={path}
                service={{
                  slug: svc.slug,
                  title: svc.title,
                  price: Number(cityPrice ?? 0) || null,
                  variants: svc.variants.map((v) => ({
                    name: v.name,
                    price: Number(v.offerPrice ?? v.price ?? 0) || null,
                  })),
                }}
              />
            </div>
          </Container>
        </Section>
        <ProcessSteps />
        {pros.length > 0 && (
          <Section tone="blush">
            <Container>
              <SectionHeading eyebrow="Artists" title={`Verified Artists in ${row.city.name}`} />
              <Carousel dots label="Artists" itemClassName="basis-[72%] sm:basis-1/3 lg:basis-1/4">
                {pros.map((p) => (
                  <ArtistCard
                    key={p.id}
                    a={{
                      slug: p.slug,
                      name: p.name,
                      photo: realImage(keys, p.photo),
                      specialization: p.specialization,
                      years: p.experienceYears,
                      city: row.city.name,
                      linked: proPageSlugs.has(p.slug),
                      kind: p.providerType === "MAKEOVER_ARTIST" ? "Makeup artist" : "Beautician",
                    }}
                  />
                ))}
              </Carousel>
            </Container>
          </Section>
        )}
        {faqs.length > 0 && (
          <Section>
            <Container className="max-w-3xl">
              <SectionHeading
                eyebrow="FAQ"
                title={`${svc.title} in ${row.city.name}: Frequently Asked Questions`}
              />
              <FaqList faqs={faqs} />
            </Container>
          </Section>
        )}
        {(cities.length > 1 || related.length > 0) && (
          <Section tone="blush" className="py-12">
            <Container className="space-y-8">
              {cities.length > 1 && (
                <div className="text-center">
                  <h3 className="font-serif text-lg font-bold text-plum-950">
                    Book {svc.title} in Other Delhi NCR Locations
                  </h3>
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    {cities.map((c) => (
                      <Link
                        key={c.slug}
                        href={urls.serviceCity(svc.slug, c.slug)}
                        className="rounded-full border border-line bg-white px-5 py-2 text-xs sm:text-sm font-medium text-plum-900 shadow-soft transition hover:border-plum-700 hover:bg-blush-50"
                      >
                        {svc.title} in {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {related.length > 0 && (
                <div className="text-center">
                  <h3 className="font-serif text-lg font-bold text-plum-950">
                    More {svc.category.name} Services in {row.city.name}
                  </h3>
                  <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                    {related.map((r) => (
                      <Link
                        key={r.slug}
                        href={urls.serviceCity(r.slug, row.city.slug)}
                        className="rounded-full border border-plum-700/20 bg-white px-4 py-2 text-xs sm:text-sm text-plum-800 hover:bg-blush-100 transition"
                      >
                        {r.title} in {row.city.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </Container>
          </Section>
        )}
      </>
    );
  }

  /* ───────── Area ───────── */
  if (page.type === "AREA") {
    const [a, keys] = await Promise.all([getAreaPage(page.entityId!), getMediaKeys()]);
    if (!a) notFound();
    const { area, pros, services, nearby, areaPageSlugs, proPageSlugs } = a;
    return (
      <AreaView
        area={{ name: area.name, slug: area.slug }}
        city={{ slug: area.city.slug, name: area.city.name }}
        path={path}
        cities={cities}
        content={area.content}
        landmarks={area.landmarks}
        services={services.map((x) => ({ ...x, category: null }))}
        nearby={nearby}
        areaPageSlugs={areaPageSlugs}
        faqs={asFaqs(area.faqs)}
        geo={
          area.latitude != null && area.longitude != null
            ? { lat: Number(area.latitude), lng: Number(area.longitude) }
            : null
        }
        artists={pros.map((p) => ({
          slug: p.slug,
          name: p.name,
          photo: realImage(keys, p.photo),
          specialization: p.specialization,
          years: p.experienceYears,
          city: area.city.name,
          linked: proPageSlugs.has(p.slug),
          kind: p.providerType === "MAKEOVER_ARTIST" ? "Makeup artist" : "Beautician",
        }))}
      />
    );
  }

  notFound();
}
