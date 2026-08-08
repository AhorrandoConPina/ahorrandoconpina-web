import Header from "@/components/Header";
import DealCard, { Deal } from "@/components/DealCard";

// PLACEHOLDER DATA — replace this function with a real Supabase query
// once the database is set up. Shape matches the `deals` table exactly
// (see db/schema.sql) so swapping this out is a drop-in change:
//
//   const { data } = await supabase
//     .from("deals")
//     .select("*, stores(name)")
//     .eq("status", "approved")
//     .order("created_at", { ascending: false })
//     .limit(20);
//
function getPlaceholderDeals(): Deal[] {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();

  return [
    {
      id: "1",
      title: "Audífonos inalámbricos Sony WH-CH520",
      slug: "audifonos-sony-wh-ch520",
      price: 29.99,
      original_price: 59.99,
      store_name: "Walmart",
      image_url: null,
      vote_score: 142,
      comment_count: 8,
      created_at: hoursAgo(2),
    },
    {
      id: "2",
      title: "Set de sartenes antiadherentes 10 piezas",
      slug: "set-sartenes-antiadherentes-10-piezas",
      price: 45.0,
      original_price: 89.99,
      store_name: "Target",
      image_url: null,
      vote_score: 97,
      comment_count: 3,
      created_at: hoursAgo(5),
    },
    {
      id: "3",
      title: "Aspiradora robot con mapeo inteligente",
      slug: "aspiradora-robot-mapeo-inteligente",
      price: 179.99,
      original_price: 349.99,
      store_name: "Best Buy",
      image_url: null,
      vote_score: 231,
      comment_count: 19,
      created_at: hoursAgo(1),
    },
    {
      id: "4",
      title: "Membresía anual Sam's Club con bono de $25",
      slug: "membresia-anual-sams-club-bono",
      price: 50.0,
      original_price: 65.0,
      store_name: "Sam's Club",
      image_url: null,
      vote_score: 64,
      comment_count: 5,
      created_at: hoursAgo(9),
    },
  ];
}

export default function Home() {
  const deals = getPlaceholderDeals();

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Header />

      <section className="bg-brand-pink-50 dark:bg-brand-pink-900/20">
        <div className="mx-auto max-w-5xl px-6 py-14 text-center">
          <h1 className="text-2xl font-medium text-brand-pink-900 dark:text-brand-pink-100 sm:text-3xl">
            Las mejores ofertas de USA, en un solo lugar
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-brand-pink-800/80 dark:text-brand-pink-100/70">
            Latinos ayudando latinos a ahorrar. Ofertas verificadas de Walmart, Target, Best Buy y más.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h2 className="mb-4 text-lg font-medium">Ofertas recientes</h2>
        <div className="flex flex-col gap-3">
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      </main>

      <footer className="border-t border-black/10 dark:border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-8 text-center text-sm text-black/50 dark:text-white/50">
          AhorrandoConPina · Latinos ayudando latinos
        </div>
      </footer>
    </div>
  );
}
