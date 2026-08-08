// POST /api/ingest/deal
//
// Called by the Python Telegram bridge (bridge/telegram_to_web.py) whenever
// a new deal post appears in the AhorrandoConPina Telegram channel.
//
// Auth: shared-secret header, not user auth. This endpoint is
// server-to-server only (your Mac Mini -> your Vercel deployment).
//
// Idempotent on telegram_message_id: re-sending the same message
// updates the existing row instead of creating a duplicate, so the
// bridge script can safely retry on network failure.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // service role: bypasses RLS, server-only
);

interface IngestPayload {
  telegram_message_id: number;
  title: string;
  description?: string;
  price?: number;
  original_price?: number;
  currency?: string;
  store_name?: string;      // resolved to store_id server-side
  category_name?: string;   // resolved to category_id server-side
  image_url?: string;
  affiliate_link: string;
  raw_link?: string;
}

function slugify(title: string, telegramId: number): string {
  const base = title
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${base}-${telegramId}`;
}

async function resolveStoreId(storeName?: string): Promise<string | null> {
  if (!storeName) return null;
  const slug = storeName.toLowerCase().trim().replace(/\s+/g, "-");
  const { data: existing } = await supabase
    .from("stores")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("stores")
    .insert({ name: storeName, slug })
    .select("id")
    .single();
  if (error) {
    console.error("Failed to create store:", error);
    return null;
  }
  return created.id;
}

export async function POST(req: NextRequest) {
  // --- auth check ---
  const authHeader = req.headers.get("x-ingest-secret");
  if (authHeader !== process.env.INGEST_SHARED_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: IngestPayload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!payload.telegram_message_id || !payload.title || !payload.affiliate_link) {
    return NextResponse.json(
      { error: "Missing required fields: telegram_message_id, title, affiliate_link" },
      { status: 400 }
    );
  }

  const storeId = await resolveStoreId(payload.store_name);
  const slug = slugify(payload.title, payload.telegram_message_id);

  // Upsert on telegram_message_id so retries/edits don't duplicate rows.
  const { data, error } = await supabase
    .from("deals")
    .upsert(
      {
        telegram_message_id: payload.telegram_message_id,
        title: payload.title,
        slug,
        description: payload.description ?? null,
        price: payload.price ?? null,
        original_price: payload.original_price ?? null,
        currency: payload.currency ?? "USD",
        store_id: storeId,
        image_url: payload.image_url ?? null,
        affiliate_link: payload.affiliate_link,
        raw_link: payload.raw_link ?? null,
        source: "telegram",
        status: "approved", // Telegram deals are pre-curated by Andres, auto-publish
      },
      { onConflict: "telegram_message_id" }
    )
    .select("id, slug")
    .single();

  if (error) {
    console.error("Deal ingest failed:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deal_id: data.id, slug: data.slug }, { status: 201 });
}
