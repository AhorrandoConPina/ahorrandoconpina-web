// GET  /api/deals/[id]/comments  -> list comments (threaded)
// POST /api/deals/[id]/comments  -> add a comment or reply
// Body for POST: { body: string, parent_comment_id?: string }

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase-server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: dealId } = await params;
  const supabase = await createSupabaseRouteClient();

  const { data, error } = await supabase
    .from("comments")
    .select("id, body, parent_comment_id, created_at, is_deleted, profiles(username, avatar_url)")
    .eq("deal_id", dealId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Comment fetch failed:", error);
    return NextResponse.json({ error: "Error al cargar comentarios" }, { status: 500 });
  }

  return NextResponse.json({ comments: data });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: dealId } = await params;
  const supabase = await createSupabaseRouteClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Debes iniciar sesión para comentar" }, { status: 401 });
  }

  const { body, parent_comment_id } = await req.json();
  if (!body || !body.trim()) {
    return NextResponse.json({ error: "El comentario no puede estar vacío" }, { status: 400 });
  }
  if (body.length > 2000) {
    return NextResponse.json({ error: "Comentario demasiado largo (máx 2000 caracteres)" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      deal_id: dealId,
      user_id: user.id,
      parent_comment_id: parent_comment_id ?? null,
      body: body.trim(),
    })
    .select("id, created_at")
    .single();

  if (error) {
    console.error("Comment insert failed:", error);
    return NextResponse.json({ error: "Error al publicar comentario" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, comment: data }, { status: 201 });
}
