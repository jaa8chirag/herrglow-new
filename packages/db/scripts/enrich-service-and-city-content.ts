import type { PrismaClient } from "../src";

interface CityProfile {
  headline: string;
  lifestyleAngle: string;
  commutePain: string;
  venueContext: string;
  climateWaterNote: string;
  highlights: string[];
  areasFallback: string[];
}

const CITY_PROFILES: Record<string, CityProfile> = {
  delhi: {
    headline: "Doorstep Salon & Bridal Artistry Across South, West, Central & North Delhi",
    lifestyleAngle:
      "Delhi celebrations, tight workdays, and weekend get-togethers leave little time for salon queues or cross-city drives. HerrGlow brings experienced, background-verified female professionals straight to your residence, hotel room, or wedding venue anywhere in Delhi.",
    commutePain:
      "Skip 60 to 90 minutes of Ring Road, Outer Ring Road, and South Delhi parking hassles—especially right after a fresh facial, manicure, or hair blowout.",
    venueContext:
      "Our Delhi team regularly handles early-morning bridal muhurats at Chhatarpur and Mehrauli farmhouses, boutique hotel get-readies in Chanakyapuri and Aerocity, and intimate family bookings across South, West, Central, and East Delhi.",
    climateWaterNote:
      "Every kit and formulation is calibrated for Delhi's seasonal humidity, hard-water dryness, and outdoor pollution so your skin stays calm and your makeup or styling holds for up to 16 hours.",
    highlights: [
      "Zero travel surcharge across South Delhi, Dwarka, Rohini, Pitampura, Lajpat Nagar & East Delhi",
      "Early-morning & late-evening slots aligned with Delhi wedding muhurats and cocktail timings",
      "Strict single-use disposables and sterilized stainless-steel tools opened in front of you",
    ],
    areasFallback: [
      "South Delhi",
      "Greater Kailash",
      "Hauz Khas",
      "Vasant Kunj",
      "Lajpat Nagar",
      "Saket",
      "Dwarka",
      "Janakpuri",
      "Rajouri Garden",
      "Rohini",
      "Pitampura",
      "Anand Vihar",
    ],
  },
  noida: {
    headline: "Verified Doorstep Beauty Inside Noida's High-Rise Societies & Sectors",
    lifestyleAngle:
      "Designed for Noida's fast-paced professionals, families, and brides living across central sectors and the Noida-Greater Noida Expressway corridor. Get five-star salon precision in the privacy of your apartment without stepping out.",
    commutePain:
      "Avoid crowded Sector 18 market traffic, DND bottlenecks, and weekend mall salon waitlists—your dedicated beautician sets up cleanly inside your home in under 5 minutes.",
    venueContext:
      "Our artists are accustomed to gated society visitor approvals (MyGate / NoBrokerhood) across Sector 50, Sector 62, Sector 75–78, Sector 104, Sector 128 Wish Town, Sector 137, and Sector 150, as well as banquet and hotel venues across Noida.",
    climateWaterNote:
      "Formulations and pre-service skin prep specifically address Noida's borewell/hard-water sensitivity and indoor AC dehydration, keeping hair smooth, skin luminous, and makeup crease-free.",
    highlights: [
      "Seamless gated-society entry across Central Noida & Noida Expressway high-rises",
      "Convenient weekday evening and weekend morning slots for working schedules",
      "100% authentic international and derma-grade brands with transparent upfront pricing",
    ],
    areasFallback: [
      "Sector 18",
      "Sector 50",
      "Sector 62",
      "Sector 63",
      "Sector 75",
      "Sector 76",
      "Sector 78",
      "Sector 104",
      "Sector 128",
      "Sector 137",
      "Sector 143",
      "Sector 150",
    ],
  },
  "greater-noida": {
    headline: "Luxury At-Home Salon & Bridal Care in Gaur City, Noida Extension & Pari Chowk",
    lifestyleAngle:
      "Residents of Greater Noida West (Noida Extension) and Main Greater Noida no longer need to drive all the way to Sector 18 Noida or Delhi for dependable luxury beauty services. HerrGlow stations vetted female specialists right inside Greater Noida.",
    commutePain:
      "Save a 90-minute round trip across Gaur Chowk or the Expressway—enjoy peaceful, hygienic salon care in your own home with zero travel fees and local area-friendly pricing.",
    venueContext:
      "From residential townships like Gaur City 1 & 2, Cherry County, Arihant Arden, and Techzone 4 to Alpha, Beta, Gamma, Delta Sectors, Pari Chowk, and Jaypee Greens, our pros cover both daily grooming and full wedding ensembles.",
    climateWaterNote:
      "Our treatments counteract Greater Noida's hard groundwater mineral buildup and dusty winds with gentle, skin-barrier-safe products and sealed hygiene protocols.",
    highlights: [
      "Dedicated local artists stationed inside Gaur City, Techzone 4 & Pari Chowk for punctual arrivals",
      "Special Greater Noida area pricing with zero hidden conveyance or society entry fees",
      "Ideal for individual home self-care as well as multi-person bridal & sangeet group bookings",
    ],
    areasFallback: [
      "Gaur City 1",
      "Gaur City 2",
      "Noida Extension",
      "Techzone 4",
      "Arihant Arden",
      "Cherry County",
      "Pari Chowk",
      "Alpha 1",
      "Beta 1",
      "Gamma 1",
      "Jaypee Greens",
      "Sector 1",
    ],
  },
};

interface CategoryProfile {
  brands: string;
  processNote: string;
  aftercareNote: string;
  homeBenefit: string;
  inclusions: string[];
  howItWorks: string[];
  aftercareTips: string[];
  suitableFor: string;
}

const CATEGORY_PROFILES: Record<string, CategoryProfile> = {
  makeup: {
    brands: "MAC, Huda Beauty, NARS, Kryolan, Bobbi Brown, and Temptu",
    processNote:
      "Your makeup artist begins with a tailored skin-prep routine (hydrating toner, barrier moisturizer, and pore-blurring primer), followed by undertone-matched foundation blending, customized eye artistry, false lashes, hairstyling, and outfit/dupatta draping.",
    aftercareNote:
      "Use a blotting paper instead of rubbing if you perspire outdoors, and remove makeup thoroughly at night with a gentle micellar cleansing balm followed by moisturizer.",
    homeBenefit:
      "Getting ready at home means zero smudge risk in transit, relaxed timing with family around you, and studio ring-light precision right in your room.",
    inclusions: [
      "Tailored skin prep & hydration before makeup application",
      "Undertone-matched HD or long-wear base blending",
      "Customized eye makeup with mink/natural false lashes",
      "Coordinated hairstyling & outfit/dupatta pin-up",
      "Sanitized brushes and single-use beauty sponges",
    ],
    howItWorks: [
      "Choose your preferred makeup look or variant and pick your date and time slot.",
      "Share your outfit color, jewellery style, and reference photo after booking confirmation.",
      "Your verified makeup artist arrives on time with ring light, sanitized brushes, and authentic luxury kit.",
      "Final mirror check in natural and warm lighting before your event begins.",
    ],
    aftercareTips: [
      "Blot gently with tissue rather than wiping if exposed to humidity.",
      "Double-cleanse with micellar water or cleansing oil before sleeping.",
      "Apply a soothing night moisturizer after removing heavy eye makeup.",
    ],
    suitableFor:
      "Brides, bridesmaids, mothers, and party guests looking for camera-ready, crease-free glam.",
  },
  "salon-at-home": {
    brands: "Italian Rica liposoluble waxes, honey/white-chocolate formulas, O3+, and Sara",
    processNote:
      "Your beautician sets up a clean disposable sheet, warms the wax or prepares fresh single-use disposables in front of you, and performs each step gently to minimize redness, ingrown hairs, or skin tugging.",
    aftercareNote:
      "Avoid hot showers, heavy perfumes, loofahs, and direct sun exposure on freshly waxed or threaded areas for 24 hours; apply soothing aloe vera gel.",
    homeBenefit:
      "Skip shared salon beds and awkward waiting rooms—enjoy complete privacy, temperature comfort, and immediate shower access at home.",
    inclusions: [
      "Fresh disposable sheet, wooden spatulas & waxing strips",
      "Skin-safe pre-wax cleansing & post-wax soothing gel/lotion",
      "Sanitized stainless-steel tweezers, clippers & cuticle tools",
      "Zero travel charges and mess-free post-service cleanup",
    ],
    howItWorks: [
      "Select the exact service or variant and schedule a convenient 2-hour window.",
      "Keep a small power socket and comfortable seating or bed space accessible.",
      "Your verified female beautician unboxes fresh single-use disposables right before starting.",
      "Relax through a calm, hygienic session followed by soothing post-care lotion.",
    ],
    aftercareTips: [
      "Wear loose, breathable cotton clothing immediately after waxing.",
      "Wait 24 hours before using exfoliating scrubs, retinol, or fragranced body lotions.",
      "Apply sunscreen on exposed arms and face before stepping outdoors.",
    ],
    suitableFor:
      "Women seeking hygienic, painless doorstep waxing, threading, body care, and mani-pedi.",
  },
  "facial-skincare": {
    brands: "O3+ Bridal/Whitening kits, Lotus Professional, Sara Oxy, and Hydra-active serums",
    processNote:
      "Every facial starts with a gentle skin assessment, followed by deep pore cleansing, mild exfoliation, steam/blackhead care where suited, lymphatic facial massage, and a cooling brightening mask.",
    aftercareNote:
      "Avoid harsh face washes, bleach, or direct midday sun for 24–48 hours post-facial so the active serums continue brightening your skin barrier.",
    homeBenefit:
      "Stepping outside into NCR sun and dust right after a facial undoes half the glow—doing your facial at home lets your skin rest and absorb serums peacefully.",
    inclusions: [
      "Skin-type assessment prior to starting treatment steps",
      "Multi-step deep cleansing, exfoliation & lymphatic massage",
      "Single-use facial sponges, headbands & disposable bedsheet",
      "Targeted radiance mask & barrier hydration finish",
    ],
    howItWorks: [
      "Pick the facial or cleanup tailored to your skin concern (glow, tan removal, hydration, or anti-aging).",
      "Your skincare specialist arrives with authentic single-session branded kits.",
      "Enjoy a 45 to 75 minute calming facial ritual without any salon noise.",
      "Receive tailored 48-hour post-facial care instructions for lasting radiance.",
    ],
    aftercareTips: [
      "Wash with plain cool water for the first 12 hours after your facial.",
      "Skip exfoliating acids, scrubs, and heavy foundation for at least 24 hours.",
      "Wear broad-spectrum SPF 50 indoors near windows and outdoors.",
    ],
    suitableFor:
      "Dull, tanned, pollution-stressed, dry, or pre-event skin needing instant healthy radiance.",
  },
  hair: {
    brands: "L'Oréal Professionnel, Matrix Biolage, Olaplex, Dyson/BaByliss styling tools",
    processNote:
      "Whether it is a nourishing hair spa, keratin/botox smoothing, or intricate bridal floral hairdo, your stylist matches heat protection, sectioning, and pins to your hair density and length.",
    aftercareNote:
      "Use a sulfate-free shampoo for spa and smoothing treatments, and gently detangle with a wide-tooth comb before bed after removing hairpins.",
    homeBenefit:
      "Wind, helmet rides, and humidity ruin fresh blowouts and intricate floral buns—getting your hair styled at home preserves volume and curl bounce.",
    inclusions: [
      "Heat-protectant serum & section-by-section styling precision",
      "Sanitized combs, brushes, crimpers & styling irons",
      "Bobby pins, U-pins & invisible hair nets for updos (as applicable)",
      "Deep conditioning / scalp massage tailored to hair texture",
    ],
    howItWorks: [
      "Select your desired hair treatment or styling look and share hair length/reference photos.",
      "Wash and dry hair beforehand for styling, or let the stylist handle spa cleansing.",
      "Your verified hair specialist arrives with sanitized styling tools and authentic masks/serums.",
      "Finish with humidity-resistant hold spray or nourishing serum shine.",
    ],
    aftercareTips: [
      "Sleep on a silk or satin pillowcase to keep curls or smoothing intact longer.",
      "For smoothing treatments, follow the 48-hour non-wash/non-tie guidance shared by your stylist.",
      "Remove bridal hairpins gently before brushing out styling spray.",
    ],
    suitableFor:
      "Brides, party guests, and anyone dealing with frizz, dryness, hair fall, or event styling.",
  },
  nails: {
    brands: "UV/LED Gel polishes, Builder Polygel, Acrylic monomers, and safe low-heat E-files",
    processNote:
      "Your nail technician preps cuticles gently, buffs and dehydrates the nail plate safely without over-filing, applies extensions or overlay with proper apex balance, and cures each gel coat under a UV/LED lamp.",
    aftercareNote:
      "Apply cuticle oil daily, wear gloves while washing dishes, and never peel off gel polish or extensions forcefully—book a safe e-file removal instead.",
    homeBenefit:
      "Relax on your own sofa while your gel nails cure or your pedicure soaks—no risking wet polish smudges on car doors or keys on the ride back.",
    inclusions: [
      "Gentle cuticle care, shaping & nail plate prep",
      "Sanitized metal pushers, nippers & controlled E-file bits",
      "UV/LED cured glossy top coat & choice of trending shades/art",
      "Nourishing cuticle oil & hand massage finish",
    ],
    howItWorks: [
      "Pick your manicure, pedicure, extension type, or safe removal option.",
      "Share nail shape (almond, coffin, square, oval) or nail-art reference with your technician.",
      "The technician sets up a clean mat and UV/LED lamp next to a power outlet.",
      "Leave with chip-free, mirror-gloss nails without stepping out.",
    ],
    aftercareTips: [
      "Massage cuticle oil nightly to prevent lifting and keep nails flexible.",
      "Avoid using your fingernails as tools to open cans or packages.",
      "Schedule an infill every 2–3 weeks or safe e-file soak-off removal.",
    ],
    suitableFor:
      "Brides, vacationers, working professionals, and anyone wanting chip-free hands and feet.",
  },
  mehndi: {
    brands: "100% organic Rajasthani Sojat henna with natural eucalyptus/clove essential oils",
    processNote:
      "Our mehndi and bridal detailing artists prepare fresh, chemical-free henna cones daily for rich natural maroon stain without harsh PPD dyes, or execute delicate eye/draping styling cleanly.",
    aftercareNote:
      "Let henna dry naturally for 4–6 hours, scrape off gently with a blunt knife or coconut oil (avoid washing with soap/water for 12 hours), and warm over mild cloves/tawa steam for a darker stain.",
    homeBenefit:
      "Bridal and family mehndi takes patience—lounging comfortably in your own living room lets you eat, hydrate, and chat effortlessly while your hands dry.",
    inclusions: [
      "100% natural, chemical-free fresh henna cones (or customized detailing)",
      "Custom bridal motifs, portrait/baraat elements, or minimal floral designs",
      "Lemon-sugar sealant spray & aftercare guidance for deep stain",
      "Punctual doorstep setup with zero mess",
    ],
    howItWorks: [
      "Book your bridal or guest mehndi session 24–48 hours before the wedding.",
      "Wash hands/feet with soap before the artist arrives (avoid heavy lotions).",
      "Choose your preferred traditional, Arabic, or custom bridal motif style.",
      "Follow the natural drying & oil-scrape aftercare for rich dark color.",
    ],
    aftercareTips: [
      "Do not wash off dried mehndi with water for at least 10–12 hours.",
      "Apply mustard, coconut, or clove oil after scraping the paste off.",
      "Avoid waxing or scrubbing after mehndi application.",
    ],
    suitableFor: "Brides, sisters, bridesmaids, Karwa Chauth, Teej, and sangeet gatherings.",
  },
  "pre-bridal": {
    brands: "O3+ Bridal Radiance, Rica Italian Wax, L'Oréal Hair Spa & Crystal Mani-Pedi",
    processNote:
      "Pre-bridal packages sequence hair removal, body polishing, brightening facials, hair spa, and hand-foot care in the exact dermatologist-friendly order so there is zero redness on your wedding day.",
    aftercareNote:
      "Hydrate well (2.5–3L water daily), avoid introducing unfamiliar active skincare products 7 days before the wedding, and apply SPF consistently.",
    homeBenefit:
      "Brides save 6+ exhausting hours of salon commuting before their wedding functions, getting rested, glowing skin and pampering at home.",
    inclusions: [
      "Multi-step sequenced skin, hair, body & nail care rituals",
      "Authentic sealed single-session facial & body-polishing kits",
      "Rica painless waxing & delicate facial hair grooming",
      "Dedicated senior beautician scheduling across 1–3 sittings",
    ],
    howItWorks: [
      "Select your 1-day, 2-day, or 3-sitting pre-bridal tier based on your wedding countdown.",
      "Our coordinator schedules sittings 3–5 days before your Haldi/Wedding for peak glow.",
      "Your verified beautician performs every treatment step calmly at your home.",
      "Walk into every ceremony with visibly radiant, smooth, camera-ready skin.",
    ],
    aftercareTips: [
      "Complete waxing at least 48–72 hours before Haldi or heavy makeup functions.",
      "Keep your skin hydrated with a gentle fragrance-free moisturizer.",
      "Get 7–8 hours of sleep before your main ceremony day.",
    ],
    suitableFor:
      "Brides-to-be, grooms' sisters, and mothers preparing for multi-day wedding celebrations.",
  },
};

const words = (html: string | null | undefined) =>
  html
    ? html
        .replace(/<[^>]+>/g, " ")
        .split(/\s+/)
        .filter(Boolean).length
    : 0;

function formatInr(n: number | null | undefined): string {
  if (!n || !Number.isFinite(n)) return "";
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export async function enrichAllServicesAndLocations(prisma: PrismaClient) {
  console.log("Enriching thin service descriptions, FAQs, and 3-city localized SEO content...");

  const services = await prisma.service.findMany({
    where: { status: "ACTIVE", mergedIntoId: null },
    include: {
      category: true,
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });

  let servicesEnriched = 0;
  for (const s of services) {
    const catProf = CATEGORY_PROFILES[s.category.slug] ?? CATEGORY_PROFILES["salon-at-home"]!;
    const currentWords = words(s.description);
    const existingFaqs = Array.isArray(s.faqs)
      ? (s.faqs as { question: string; answer: string }[])
      : [];
    const variantNames = s.variants.map((v) => v.name);
    const priceText = s.offerPrice
      ? formatInr(Number(s.offerPrice))
      : s.price
        ? formatInr(Number(s.price))
        : "";
    const durationText = s.duration || "45 to 90 minutes";

    const updateData: Record<string, unknown> = {};

    if (currentWords < 120) {
      const variantSentence =
        variantNames.length > 0
          ? `<p><strong>Available Options &amp; Tiers:</strong> Choose from ${variantNames.slice(0, 6).join(", ")}${variantNames.length > 6 ? `, and ${variantNames.length - 6} more customizable variants` : ""} to match your skin tone, occasion, and budget.</p>`
          : "";

      const richDesc = [
        `<p>HerrGlow offers professional <strong>${s.title}</strong> delivered comfortably at your doorstep by background-verified female specialists. ${s.shortDescription ? s.shortDescription.replace(/<[^>]+>/g, "").trim() : `Designed for clients who want clean, unhurried ${s.category.name.toLowerCase()} results without salon travel or waiting queues.`}</p>`,
        `<p>${catProf.processNote} We work strictly with authentic salon-grade products including ${catProf.brands}, paired with fresh single-use disposables and sterilized tools for every appointment (${durationText}${priceText ? `, starting at ${priceText}` : ""}).</p>`,
        variantSentence,
        `<p><strong>Why Book at Home:</strong> ${catProf.homeBenefit} ${catProf.aftercareNote}</p>`,
      ]
        .filter(Boolean)
        .join("\n\n");

      updateData.description = richDesc;
    }

    if (!s.whatsIncluded || s.whatsIncluded.length === 0) {
      const featItems = (s.features ?? "")
        .split(/\r?\n|;|•/)
        .map((x) => x.trim())
        .filter(Boolean);
      updateData.whatsIncluded = featItems.length >= 3 ? featItems : catProf.inclusions;
    }
    if (!s.howItWorks || s.howItWorks.length === 0) {
      updateData.howItWorks = catProf.howItWorks;
    }
    if (!s.aftercareTips || s.aftercareTips.length === 0) {
      updateData.aftercareTips = catProf.aftercareTips;
    }
    if (!s.suitableFor) {
      updateData.suitableFor = catProf.suitableFor;
    }
    if (existingFaqs.length < 3) {
      updateData.faqs = [
        {
          question: `What is included in ${s.title} at home?`,
          answer: `${s.title} includes ${catProf.inclusions.slice(0, 3).join(", ").toLowerCase()}, along with authentic products (${catProf.brands}) and clean single-use disposables.${variantNames.length ? ` Available options include ${variantNames.slice(0, 4).join(", ")}.` : ""}`,
        },
        {
          question: `How much time does ${s.title} take and what does it cost?`,
          answer: `A typical session takes ${durationText}.${priceText ? ` Pricing starts at ${priceText}, with zero hidden travel fees.` : " Final transparent pricing is shown before confirmation."}`,
        },
        {
          question: `Are your beauticians for ${s.title} female and verified?`,
          answer:
            "Yes, 100%. Every HerrGlow professional visiting your home is female, identity-checked, and trained in strict hygiene protocols.",
        },
        {
          question: `How do I prepare before the specialist arrives?`,
          answer: `${catProf.homeBenefit} Simply keep a comfortable chair or seating area, mirror access, and a normal power socket ready.`,
        },
      ];
    }
    if (!s.seoTitle) {
      updateData.seoTitle = `${s.title} at Home | Verified Female Artists | HerrGlow`;
    }
    if (!s.seoDescription) {
      updateData.seoDescription = `Book ${s.title} at home in Delhi, Noida & Greater Noida${priceText ? ` from ${priceText}` : ""}. 100% verified female pros, sanitized kits & zero travel charges.`;
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.service.update({
        where: { id: s.id },
        data: updateData,
      });
      servicesEnriched++;
    }
  }
  console.log(`Enriched ${servicesEnriched} services with complete descriptions/FAQs/checklists.`);

  // Enrich all active ServiceCity pairs across Delhi, Noida & Greater Noida
  const cities = await prisma.city.findMany({
    where: { isActive: true },
    include: {
      areas: {
        where: { status: "ACTIVE" },
        orderBy: [{ leadCount: "desc" }, { name: "asc" }],
        select: { name: true, slug: true, zone: true },
        take: 14,
      },
    },
  });

  // Reload refreshed services
  const freshServices = await prisma.service.findMany({
    where: { status: "ACTIVE", mergedIntoId: null },
    include: {
      category: true,
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });

  let scUpdated = 0;
  for (const service of freshServices) {
    const catProf = CATEGORY_PROFILES[service.category.slug] ?? CATEGORY_PROFILES["salon-at-home"]!;
    const variantNames = service.variants.map((v) => v.name);

    for (const city of cities) {
      const profile = CITY_PROFILES[city.slug] ?? {
        headline: `Doorstep ${service.title} Across ${city.name}`,
        lifestyleAngle: `Book reliable ${service.title.toLowerCase()} at home in ${city.name} with background-verified female professionals.`,
        commutePain: `Skip local salon travel and waiting queues in ${city.name}.`,
        venueContext: `Available across homes, apartments, and event venues throughout ${city.name}.`,
        climateWaterNote: `Using authentic salon-grade kits selected for ${city.name}'s weather and skin needs.`,
        highlights: [
          `Doorstep service across all major sectors of ${city.name}`,
          "Zero hidden travel fee and sanitized single-use disposables",
          "Pay only 10% advance to lock your preferred slot",
        ],
        areasFallback: [city.name],
      };

      const baseOffer = service.offerPrice ?? service.price;
      let priceOverride: number | null = null;
      if (baseOffer) {
        const num = Number(baseOffer);
        if (city.slug === "greater-noida") {
          priceOverride = Math.round((num * 0.95) / 10) * 10;
        } else if (city.slug === "delhi") {
          priceOverride = Math.round((num * 1.05) / 10) * 10;
        } else {
          priceOverride = num;
        }
      }

      const cityAreaNames = Array.from(
        new Set([
          ...city.areas
            .map((a) => a.name)
            .filter((n) => n.toLowerCase() !== city.name.toLowerCase()),
          ...profile.areasFallback,
        ])
      ).slice(0, 12);

      const priceLine = priceOverride
        ? `Transparent ${city.name} pricing starts at <strong>${formatInr(priceOverride)}</strong>${service.price && Number(service.price) > priceOverride ? ` (regular ${formatInr(Number(service.price))})` : ""}, inclusive of travel and authentic products.`
        : `Transparent upfront pricing in ${city.name} with zero hidden travel charges.`;

      const variantPrices = service.variants
        .map((v) => Number(v.offerPrice ?? v.price))
        .filter((n) => Number.isFinite(n) && n > 0);
      const minP = variantPrices.length
        ? Math.min(priceOverride ?? variantPrices[0]!, ...variantPrices)
        : priceOverride;
      const maxP = variantPrices.length ? Math.max(...variantPrices) : priceOverride;
      const costRangeAnswer =
        minP && maxP && maxP > minP
          ? `${service.title} in ${city.name} starts from ${formatInr(minP)} and goes up to ${formatInr(maxP)} depending on the package or variant chosen.`
          : minP
            ? `${service.title} in ${city.name} starts at ${formatInr(minP)} with zero extra travel or hidden society charges.`
            : `Final pricing for ${service.title} in ${city.name} is confirmed transparently before your booking.`;

      const localHtml = `
<h2>${service.title} at Home in ${city.name}</h2>
<p><strong>${profile.headline}.</strong> ${profile.lifestyleAngle} With HerrGlow, you get verified female beauty specialists delivering salon-grade <strong>${service.title.toLowerCase()}</strong> in ${city.name} (${service.duration || "45–90 mins"}) right inside your home or venue.</p>
<p>${profile.commutePain} ${priceLine}</p>

<h3>Tailored for ${city.name} Homes, Societies &amp; Venues</h3>
<p>${profile.venueContext} ${catProf.processNote}</p>
<p>${profile.climateWaterNote} Every professional carries authentic branded products (${catProf.brands}), sealed single-use disposables, and sterilized stainless-steel implements.</p>

${
  variantNames.length > 0
    ? `<h3>Popular ${service.title} Options in ${city.name}</h3>
<p>Clients in ${city.name} can customize their booking from ${variantNames.length} curated options including <strong>${variantNames.slice(0, 5).join(", ")}</strong>${variantNames.length > 5 ? ` and more` : ""}.</p>`
    : ""
}

<h3>Why ${city.name} Clients Choose HerrGlow</h3>
<ul>
  ${profile.highlights.map((h) => `<li>${h}</li>`).join("\n  ")}
  <li><strong>100% Female Verified Pros:</strong> Background-checked specialists with transparent 10% slot advance and free rescheduling up to 2 hours prior.</li>
</ul>

<h3>Popular ${city.name} Areas We Serve for ${service.title}</h3>
<p>Our doorstep coverage in ${city.name} spans <strong>${cityAreaNames.join(", ")}</strong>, and surrounding residential societies, sectors, and hotel/banquet venues.</p>
`.trim();

      const localFaqs = [
        {
          question: `How much does ${service.title.toLowerCase()} cost in ${city.name}?`,
          answer: `${costRangeAnswer} There is no extra travel fee anywhere in ${city.name}, and only a 10% advance locks your slot.`,
        },
        {
          question: `Which areas of ${city.name} are covered for ${service.title.toLowerCase()}?`,
          answer: `We cover ${cityAreaNames.slice(0, 8).join(", ")} and nearby sectors across ${city.name}. Enter your area or society name in the booking form to match the closest available specialist.`,
        },
        {
          question: `Does the artist come to both homes and wedding/hotel venues in ${city.name}?`,
          answer: `Yes! ${profile.venueContext} Your specialist arrives on time with everything needed—just keep a chair, mirror, and power socket handy.`,
        },
        {
          question: `What hygiene and product standards do you follow in ${city.name}?`,
          answer: `We send only 100% verified female beauticians using authentic brands (${catProf.brands}), fresh single-use disposables, and sanitized tools.`,
        },
      ];

      await prisma.serviceCity.upsert({
        where: {
          serviceId_cityId: { serviceId: service.id, cityId: city.id },
        },
        update: {
          priceOverride: priceOverride ?? undefined,
          localContent: localHtml,
          faqs: localFaqs,
          active: true,
          contentStatus: "PUBLISHED",
          generatedAt: new Date(),
        },
        create: {
          serviceId: service.id,
          cityId: city.id,
          priceOverride: priceOverride ?? undefined,
          localContent: localHtml,
          faqs: localFaqs,
          active: true,
          contentStatus: "PUBLISHED",
          generatedAt: new Date(),
        },
      });
      scUpdated++;
    }
  }

  console.log(
    `Enriched ${scUpdated} ServiceCity pages with 250+ word city-tailored SEO copy & localized FAQs!`
  );
}
