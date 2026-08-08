// POST /api/deals/submit
//
// User-facing deal submission. Unlike the Telegram ingestion route,
// these go into the moderation queue (status = "pending") so spam
// or low-quality submissions don't dilute the public feed while the
// community is still small. A moderator/admin approves via the
// admin queue (not built yet — see docs/roadmap.md).
//
// Auth: requires a logged-in user (Supabase session cookie).

import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Debes iniciar sesión para publicar una oferta" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, price, original_price, store_name, affiliate_link, image_url } = body;

  if (!title || !affiliate_link) {
    return NextResponse.json({ error: "Título y enlace son obligatorios" }, { status: 400 });
  }

  // Basic anti-spam: cap pending submissions per user.
  const { count } = await supabase
    .from("deals")
    .select("id", { count: "exact", head: true })
    .eq("submitted_by", user.id)
    .eq("status", "pending");

  if ((count ?? 0) >= 5) {
    return NextResponse.json(
      { error: "Tienes demasiadas ofertas pendientes de revisión. Espera a que se aprueben." },
      { status: 429 }
    );
  }

  const slug = `${title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80)}-${Date.now()}`;

  const { data, error } = await supabase
    .from("deals")
    .insert({
      title,
      slug,
      description: description ?? null,
      price: price ?? null,
      original_price: original_price ?? null,
      affiliate_link,
      image_url: image_url ?? null,
      source: "user_submitted",
      submitted_by: user.id,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    console.error("User deal submission failed:", error);
    return NextResponse.json({ error: "Error al guardar la oferta" }, { status: 500 });
  }

  return NextResponse.json(
    { ok: true, deal_id: data.id, message: "¡Gracias! Tu oferta será revisada pronto." },
    { status: 201 }
  );
}
