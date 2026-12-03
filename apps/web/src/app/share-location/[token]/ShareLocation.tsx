"use client";

import { useEffect, useRef, useState } from "react";

type State = "idle" | "locating" | "done" | "error";

export function ShareLocation({ token }: { token: string }) {
  const [state, setState] = useState<State>("idle");
  const [msg, setMsg] = useState("");
  const [live, setLive] = useState(false);
  const [sentAt, setSentAt] = useState<Date | null>(null);
  const watch = useRef<number | null>(null);
  const last = useRef(0);

  const send = async (pos: GeolocationPosition) => {
    const res = await fetch("/api/v1/pro-location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      }),
    });
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || "Could not save location");
    setSentAt(new Date());
    setMsg(`Thank you ${j.name}! Your location is saved.`);
    setState("done");
  };

  const fail = (e: unknown) => {
    const g = e as GeolocationPositionError;
    setState("error");
    setMsg(
      g?.code === 1
        ? "Location permission was denied. Please allow location access in your browser and try again."
        : (e as Error)?.message || "Could not get your location. Please try again."
    );
  };

  const share = () => {
    if (!navigator.geolocation) return fail(new Error("This browser does not support location."));
    setState("locating");
    navigator.geolocation.getCurrentPosition((p) => send(p).catch(fail), fail, {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0,
    });
  };

  useEffect(() => {
    if (!live || !navigator.geolocation) return;
    watch.current = navigator.geolocation.watchPosition(
      (p) => {
        if (Date.now() - last.current < 60_000) return; // at most once a minute
        last.current = Date.now();
        send(p).catch(fail);
      },
      fail,
      { enableHighAccuracy: true, maximumAge: 30_000 }
    );
    return () => {
      if (watch.current != null) navigator.geolocation.clearWatch(watch.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={share}
        disabled={state === "locating"}
        className="w-full rounded-2xl bg-plum-800 px-5 py-4 text-base font-bold text-white shadow-soft transition hover:bg-plum-950 disabled:opacity-60"
      >
        {state === "locating" ? "Getting your location…" : "📍 Share my live location"}
      </button>
      <label className="flex items-start gap-2 text-sm text-ink-soft">
        <input
          type="checkbox"
          checked={live}
          onChange={(e) => setLive(e.target.checked)}
          className="mt-1 size-4 accent-[var(--color-plum-700)]"
        />
        <span>
          Keep updating while this page stays open (so we can send you the nearest bookings).
        </span>
      </label>
      {msg && (
        <p
          role="status"
          className={
            state === "error"
              ? "rounded-xl bg-rose-50 p-3 text-sm text-rose-800"
              : "rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
          }
        >
          {msg}
          {state === "done" && sentAt && (
            <span className="block text-xs opacity-80">
              Last updated{" "}
              {sentAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
