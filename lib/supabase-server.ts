// Shared helper for creating a Supabase client inside Next.js Route
// Handlers, reading the user's session from cookies. Replaces the
// deprecated @supabase/auth-helpers-nextjs package.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseRouteClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll called from a Server Component context where cookies
            // can't be written — safe to ignore if middleware refreshes
            // the session.
          }
        },
      },
    }
  );
}
