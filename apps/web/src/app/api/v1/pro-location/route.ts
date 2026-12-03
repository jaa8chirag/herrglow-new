import { recordProLocationByToken } from "@herrglow/core";

export const dynamic = "force-dynamic";

/** Artist shares a live GPS fix from the secret link sent to her. No login: the token is the credential. */
export async function POST(req: Request) {
  let body: { token?: string; lat?: number; lng?: number; accuracy?: number };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  const res = await recordProLocationByToken(
    String(body.token ?? ""),
    Number(body.lat),
    Number(body.lng),
    body.accuracy != null ? Number(body.accuracy) : undefined
  );
  return Response.json(res, {
    status: res.ok ? 200 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}
