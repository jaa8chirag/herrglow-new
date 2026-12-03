import type { Metadata } from "next";
import { ShareLocation } from "./ShareLocation";

export const metadata: Metadata = {
  title: "Share your location | HerrGlow",
  robots: { index: false, follow: false },
};

export default async function ShareLocationPage(props: PageProps<"/share-location/[token]">) {
  const { token } = await props.params;
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 p-6">
      <div className="text-center">
        <h1 className="font-serif !text-3xl text-plum-950">HerrGlow</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Tap the button so we can match you with the nearest bookings. We only use your location to
          assign work, and never share it publicly.
        </p>
      </div>
      <ShareLocation token={token} />
    </main>
  );
}
