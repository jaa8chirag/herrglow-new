import Link from "next/link";
import { notFound } from "next/navigation";
import { areasOfCity, getProAdmin } from "@herrglow/core";
import { PageHeader, Panel, Tabs } from "@/components/admin/layout";
import { RichField } from "@/components/admin/RichField";
import { UploadField } from "@/components/admin/UploadField";
import { Field, Pill, SubmitButton, inputCls } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import {
  attachPhoto,
  attachPortfolio,
  removePhotoAction,
  removePortfolioAction,
  locationLinkAction,
  saveCoverageAction,
  savePrivateAction,
  saveProfileAction,
  saveServicesAction,
} from "../actions";

export default async function ProEdit(props: PageProps<"/admin/pros/[id]">) {
  await requireAdmin("pros");
  const { id } = await props.params;
  const sp = await props.searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const data = await getProAdmin(id);
  if (!data) notFound();
  const { pro, categories, cities, noindexReason, mediaKeys } = data;
  const citySlug = one(sp.city) ?? cities.find((c) => c.isActive)?.slug ?? cities[0]?.slug;
  const areas = citySlug ? await areasOfCity(citySlug) : [];
  const covered = new Set(pro.coverage.map((c) => c.areaId));
  const mine = new Set(pro.services.map((s) => s.serviceId));
  const portfolio = (Array.isArray(pro.portfolio) ? pro.portfolio : []) as {
    path: string;
    alt: string;
  }[];
  const photoUrl = pro.photo && mediaKeys.has(pro.photo) ? mediaUrl(pro.photo) : null;
  const ok = one(sp.ok);
  const pv = pro.private;
  const catNames = (pv?.categories ?? []).map(
    (slug) => categories.find((c) => c.slug === slug)?.name ?? slug
  );
  const hasGps = pv?.latitude != null && pv?.longitude != null;
  const lat = hasGps ? Number(pv!.latitude) : null;
  const lng = hasGps ? Number(pv!.longitude) : null;
  const mapsUrl = hasGps ? `https://www.google.com/maps?q=${lat},${lng}` : null;
  const SRC: Record<string, string> = {
    registration: "Shared at registration",
    "live-link": "Live link (artist's phone)",
    admin: "Entered by admin",
  };
  const ago = (d: Date) => {
    const m = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    if (m < 2) return "just now";
    if (m < 60) return `${m} min ago`;
    if (m < 1440) return `${Math.round(m / 60)} h ago`;
    return `${Math.round(m / 1440)} days ago`;
  };
  const shareUrl = pv?.locationToken ? `${SITE_URL}/share-location/${pv.locationToken}` : null;
  const askWa =
    shareUrl && pv?.phone
      ? whatsappLink(
          pv.phone,
          `Hi ${pro.name.split(" ")[0]}, please tap this link and press "Share my live location" so HerrGlow can send you the nearest bookings: ${shareUrl}`
        )
      : null;
  const idProofUrl = pv?.idProofKey ? mediaUrl(pv.idProofKey) : null;
  const coverageByCity = new Map<string, number>();
  for (const c of pro.coverage)
    coverageByCity.set(c.area.citySlug, (coverageByCity.get(c.area.citySlug) ?? 0) + 1);

  return (
    <>
      <PageHeader
        title={pro.name}
        subtitle={
          <>
            <Link className="underline" href="/admin/pros">
              ← Artists
            </Link>{" "}
            ·{" "}
            <Pill tone={pro.status === "ACTIVE" ? "good" : "neutral"}>
              {pro.status.toLowerCase()}
            </Pill>{" "}
            {pro.coverage.length === 0 && pro.status === "ACTIVE" && (
              <Pill tone="bad">needs coverage</Pill>
            )}
          </>
        }
      />
      {ok && <p className="mb-4 rounded-lg bg-emerald-100 p-3 text-sm text-emerald-800">{ok}</p>}
      <p className="mb-4 text-sm">
        {noindexReason ? (
          <span className="text-amber-700">Public page is noindex: {noindexReason}.</span>
        ) : (
          <span className="text-emerald-700">Public page is indexable.</span>
        )}
      </p>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Registration details">
          <dl className="grid grid-cols-[150px_1fr] gap-y-2.5 text-sm">
            <dt className="text-ink-soft">Artist type</dt>
            <dd className="font-medium text-plum-950">
              {pv?.artistType === "PARLOUR_OWNER"
                ? "Parlour / salon owner"
                : pv?.artistType
                  ? "Freelancer"
                  : "—"}
            </dd>
            {pv?.artistType === "PARLOUR_OWNER" && (
              <>
                <dt className="text-ink-soft">Parlour name</dt>
                <dd className="font-medium text-plum-950">{pv.parlourName ?? "—"}</dd>
                <dt className="text-ink-soft">Parlour address</dt>
                <dd>{pv.parlourAddress ?? "—"}</dd>
              </>
            )}
            <dt className="text-ink-soft">Mobile</dt>
            <dd className="font-mono">{pv?.phone ?? "—"}</dd>
            <dt className="text-ink-soft">Email</dt>
            <dd>{pv?.email ?? "—"}</dd>
            <dt className="text-ink-soft">Experience</dt>
            <dd>{pro.experienceYears != null ? `${pro.experienceYears} years` : "—"}</dd>
            <dt className="text-ink-soft">Service categories</dt>
            <dd>
              {catNames.length ? (
                <span className="flex flex-wrap gap-1.5">
                  {catNames.map((c) => (
                    <Pill key={c} tone="neutral">
                      {c}
                    </Pill>
                  ))}
                </span>
              ) : (
                "—"
              )}
            </dd>
            <dt className="text-ink-soft">Services they offer</dt>
            <dd>{pv?.servicesText ?? "—"}</dd>
            <dt className="text-ink-soft">Areas they work in</dt>
            <dd>{pv?.serviceAreasText ?? "—"}</dd>
            <dt className="text-ink-soft">Travel radius</dt>
            <dd>{pv?.travelRadius ? `${pv.travelRadius} km` : "—"}</dd>
            <dt className="text-ink-soft">Portfolio link</dt>
            <dd className="break-all">
              {pv?.portfolioUrl ? (
                <a
                  href={pv.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-700 underline"
                >
                  {pv.portfolioUrl}
                </a>
              ) : (
                "—"
              )}
            </dd>
            <dt className="text-ink-soft">ID proof</dt>
            <dd>
              {pv?.idProofKey ? (
                idProofUrl ? (
                  <a
                    href={idProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rose-700 underline"
                  >
                    View uploaded ID proof
                  </a>
                ) : (
                  <span className="text-ink-soft">Uploaded ({pv.idProofKey})</span>
                )
              ) : (
                <span className="text-amber-700">Not uploaded</span>
              )}
            </dd>
            <dt className="text-ink-soft">Their message</dt>
            <dd className="whitespace-pre-wrap">{pv?.applicationMessage ?? "—"}</dd>
            {pv?.applicationId && (
              <>
                <dt className="text-ink-soft">Application</dt>
                <dd>
                  <Link
                    className="text-rose-700 underline"
                    href={`/admin/applications/${pv.applicationId}`}
                  >
                    Open original application
                  </Link>
                </dd>
              </>
            )}
          </dl>
        </Panel>

        <Panel title="Live location">
          {hasGps ? (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                <p className="font-mono text-base font-bold text-plum-950">
                  {lat!.toFixed(5)}, {lng!.toFixed(5)}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  {pv?.locationSource
                    ? (SRC[pv.locationSource] ?? pv.locationSource)
                    : "Saved location"}
                  {pv?.locationUpdatedAt ? ` · updated ${ago(pv.locationUpdatedAt)}` : ""}
                  {pv?.locationAccuracy ? ` · accuracy ±${pv.locationAccuracy} m` : ""}
                </p>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs font-semibold text-rose-700 underline"
                  >
                    Open in Google Maps ↗
                  </a>
                )}
              </div>
              {lat != null && lng != null && (
                <iframe
                  title="Artist location"
                  loading="lazy"
                  className="h-44 w-full rounded-xl border border-line"
                  src={`https://maps.google.com/maps?q=${lat},${lng}&z=14&output=embed`}
                />
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              No location saved yet. Send the live-location link below.
            </p>
          )}

          <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <p className="font-semibold text-plum-900">Ask the artist to share her live location</p>
            {shareUrl ? (
              <>
                <input
                  readOnly
                  value={shareUrl}
                  className={inputCls + " font-mono text-xs"}
                  aria-label="Live location link"
                />
                <div className="flex flex-wrap items-center gap-2">
                  {askWa ? (
                    <a
                      href={askWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1f8f4e]"
                    >
                      Send on WhatsApp
                    </a>
                  ) : (
                    <span className="text-xs text-amber-800">
                      Add her phone number to send on WhatsApp.
                    </span>
                  )}
                  <form action={locationLinkAction}>
                    <input type="hidden" name="id" value={pro.id} />
                    <input type="hidden" name="rotate" value="1" />
                    <button className="text-xs text-ink-soft underline">Reset link</button>
                  </form>
                </div>
                <p className="text-[11px] text-ink-soft">
                  Anyone with this link can update this artist&apos;s location, so send it only to
                  her.
                </p>
              </>
            ) : (
              <form action={locationLinkAction}>
                <input type="hidden" name="id" value={pro.id} />
                <SubmitButton variant="ghost">Generate live-location link</SubmitButton>
              </form>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Profile">
          <form action={saveProfileAction} className="grid gap-4">
            <input type="hidden" name="id" value={pro.id} />
            <Field label="Name">
              <input name="name" defaultValue={pro.name} required className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select name="providerType" defaultValue={pro.providerType} className={inputCls}>
                  <option value="BEAUTICIAN">Beautician</option>
                  <option value="MAKEOVER_ARTIST">Makeover artist</option>
                  <option value="BOTH">Both</option>
                </select>
              </Field>
              <Field label="Status">
                <select name="status" defaultValue={pro.status} className={inputCls}>
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </Field>
            </div>
            <Field label="Specialisation">
              <input
                name="specialization"
                defaultValue={pro.specialization ?? ""}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Experience (years)">
                <input
                  name="experienceYears"
                  inputMode="numeric"
                  defaultValue={pro.experienceYears ?? ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Base price (₹)">
                <input
                  name="basePrice"
                  inputMode="decimal"
                  defaultValue={pro.basePrice ? String(Number(pro.basePrice)) : ""}
                  className={inputCls}
                />
              </Field>
            </div>
            <RichField
              name="bio"
              label="Bio (HTML)"
              defaultValue={pro.bio ?? ""}
              target={50}
              rows={8}
            />
            <Field label="SEO title">
              <input name="seoTitle" defaultValue={pro.seoTitle ?? ""} className={inputCls} />
            </Field>
            <Field label="SEO description">
              <textarea
                name="seoDescription"
                rows={2}
                defaultValue={pro.seoDescription ?? ""}
                className={inputCls}
              />
            </Field>
            <SubmitButton>Save profile</SubmitButton>
          </form>
        </Panel>

        <div className="grid content-start gap-6">
          <Panel title="Photo">
            <div className="mb-4 flex items-center gap-4">
              {photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */ <img
                  src={photoUrl}
                  alt={pro.name}
                  className="size-24 rounded-full object-cover"
                />
              ) : (
                <span className="grid size-24 place-items-center rounded-full bg-blush-100 text-3xl text-plum-800">
                  {pro.name[0]}
                </span>
              )}
              <div className="text-sm text-ink-soft">
                {photoUrl
                  ? "A real photo is set."
                  : pro.photo
                    ? "A legacy path is stored but the file was never uploaded, so it counts as a placeholder."
                    : "No photo yet."}
                {pro.photo && (
                  <form action={removePhotoAction} className="mt-2">
                    <input type="hidden" name="id" value={pro.id} />
                    <button className="text-xs underline">Remove photo</button>
                  </form>
                )}
              </div>
            </div>
            <UploadField
              folder="pros"
              label="Upload photo"
              onUploaded={attachPhoto.bind(null, pro.id)}
            />
          </Panel>

          <Panel title="Portfolio">
            <div className="mb-4 grid grid-cols-4 gap-2">
              {portfolio
                .filter((p) => mediaKeys.has(p.path))
                .map((p) => (
                  <form key={p.path} action={removePortfolioAction} className="relative">
                    <input type="hidden" name="id" value={pro.id} />
                    <input type="hidden" name="path" value={p.path} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mediaUrl(p.path)!}
                      alt={p.alt}
                      className="aspect-square w-full rounded-lg object-cover"
                    />
                    <button
                      className="absolute right-1 top-1 rounded bg-white/90 px-1.5 text-xs text-rose-700"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </form>
                ))}
              {portfolio.length > 0 && !portfolio.some((p) => mediaKeys.has(p.path)) && (
                <p className="col-span-4 text-sm text-ink-soft">
                  {portfolio.length} legacy portfolio paths stored; files not uploaded yet.
                </p>
              )}
            </div>
            <UploadField
              folder="pros"
              label="Add portfolio image"
              onUploaded={attachPortfolio.bind(null, pro.id)}
            />
          </Panel>

          <Panel title="Registration & private details (admin only, never public)">
            <form action={savePrivateAction} className="grid gap-3">
              <input type="hidden" name="id" value={pro.id} />
              <Field label="Artist type">
                <select name="artistType" defaultValue={pv?.artistType ?? ""} className={inputCls}>
                  <option value="">Not set</option>
                  <option value="FREELANCER">Freelancer</option>
                  <option value="PARLOUR_OWNER">Parlour / salon owner</option>
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Parlour name">
                  <input
                    name="parlourName"
                    defaultValue={pv?.parlourName ?? ""}
                    className={inputCls}
                  />
                </Field>
                <Field label="Travel radius (km)">
                  <input
                    name="travelRadius"
                    inputMode="numeric"
                    defaultValue={pv?.travelRadius ?? ""}
                    className={inputCls}
                  />
                </Field>
              </div>
              <Field label="Parlour address">
                <input
                  name="parlourAddress"
                  defaultValue={pv?.parlourAddress ?? ""}
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Phone">
                  <input name="phone" defaultValue={pv?.phone ?? ""} className={inputCls} />
                </Field>
                <Field label="Email">
                  <input name="email" defaultValue={pv?.email ?? ""} className={inputCls} />
                </Field>
              </div>
              <Field label="Home address">
                <input
                  name="addressLine"
                  defaultValue={pv?.addressLine ?? ""}
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Landmark">
                  <input name="landmark" defaultValue={pv?.landmark ?? ""} className={inputCls} />
                </Field>
                <Field label="Pincode">
                  <input name="pincode" defaultValue={pv?.pincode ?? ""} className={inputCls} />
                </Field>
              </div>
              <Field label="Areas they work in">
                <textarea
                  name="serviceAreasText"
                  rows={2}
                  defaultValue={pv?.serviceAreasText ?? ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Services they offer (their words)">
                <textarea
                  name="servicesText"
                  rows={2}
                  defaultValue={pv?.servicesText ?? ""}
                  className={inputCls}
                />
              </Field>
              <Field label="Portfolio link">
                <input
                  name="portfolioUrl"
                  defaultValue={pv?.portfolioUrl ?? ""}
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Latitude" hint="Fills automatically from the live link">
                  <input
                    name="latitude"
                    inputMode="decimal"
                    defaultValue={pv?.latitude != null ? String(Number(pv.latitude)) : ""}
                    className={inputCls + " font-mono"}
                  />
                </Field>
                <Field label="Longitude">
                  <input
                    name="longitude"
                    inputMode="decimal"
                    defaultValue={pv?.longitude != null ? String(Number(pv.longitude)) : ""}
                    className={inputCls + " font-mono"}
                  />
                </Field>
              </div>
              <SubmitButton variant="ghost">Save registration details</SubmitButton>
            </form>
          </Panel>
        </div>
      </div>

      <Panel title="Services offered" className="mt-6">
        <form action={saveServicesAction} className="grid gap-5">
          <input type="hidden" name="id" value={pro.id} />
          {categories.map((c) => (
            <fieldset key={c.id}>
              <legend className="mb-2 text-sm font-semibold text-plum-900">{c.name}</legend>
              <div className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">
                {c.services.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="serviceId"
                      value={s.id}
                      defaultChecked={mine.has(s.id)}
                      className="accent-[var(--color-plum-700)]"
                    />
                    {s.title}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <SubmitButton>Save services</SubmitButton>
        </form>
      </Panel>

      <Panel title="Coverage areas" className="mt-6">
        <Tabs
          items={cities.map((c) => ({
            href: `?city=${c.slug}`,
            active: c.slug === citySlug,
            label: (
              <>
                {c.name}
                {!c.isActive && <span className="opacity-60"> (inactive)</span>} ·{" "}
                {coverageByCity.get(c.slug) ?? 0}
              </>
            ),
          }))}
        />
        {areas.length === 0 ? (
          <p className="text-sm text-ink-soft">Choose a city.</p>
        ) : (
          <form action={saveCoverageAction} className="grid gap-4">
            <input type="hidden" name="id" value={pro.id} />
            <input type="hidden" name="city" value={citySlug} />
            <div className="grid max-h-96 gap-1 overflow-y-auto rounded-xl border border-line p-3 sm:grid-cols-2 xl:grid-cols-3">
              {areas.map((a) => (
                <label key={a.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="areaId"
                    value={a.id}
                    defaultChecked={covered.has(a.id)}
                    className="accent-[var(--color-plum-700)]"
                  />
                  {a.name}
                  {a.zone && <span className="text-xs text-ink-soft">({a.zone})</span>}
                </label>
              ))}
            </div>
            <SubmitButton>Save coverage for this city</SubmitButton>
          </form>
        )}
      </Panel>
    </>
  );
}
