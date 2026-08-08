// POST /api/deals/[id]/vote
// Body: { direction: 1 | -1 }
//
// Upserts the user's vote. Voting the same direction twice removes
// the vote (toggle-off behavior, standard on Reddit/Slickdeals-style
// sites). The deals.vote_score column updates automatically via the
// Postgres trigger defined in db/schema.sql — no manual recompute here.

import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createRouteHandlerClient({ cookies });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Debes iniciar sesión para votar" }, { status: 401 });
  }

  const { direction } = await req.json();
  if (direction !== 1 && direction !== -1) {
    return NextResponse.json({ error: "direction debe ser 1 o -1" }, { status: 400 });
  }

  const dealId = params.id;

  const { data: existingVote } = await supabase
    .from("votes")
    .select("id, direction")
    .eq("deal_id", dealId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingVote && existingVote.direction === direction) {
    // Same direction clicked again -> remove vote (toggle off)
    await supabase.from("votes").delete().eq("id", existingVote.id);
    return NextResponse.json({ ok: true, vote: null });
  }

  const { error } = await supabase
    .from("votes")
    .upsert({ deal_id: dealId, user_id: user.id, direction }, { onConflict: "deal_id,user_id" });

  if (error) {
    console.error("Vote failed:", error);
    return NextResponse.json({ error: "Error al votar" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, vote: direction });
}
