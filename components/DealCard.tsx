export interface Deal {
  id: string;
  title: string;
  slug: string;
  price: number | null;
  original_price: number | null;
  store_name: string | null;
  image_url: string | null;
  vote_score: number;
  comment_count: number;
  created_at: string;
}

function discountPercent(price: number | null, original: number | null): number | null {
  if (!price || !original || original <= price) return null;
  return Math.round(((original - price) / original) * 100);
}

function timeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return "hace unos min";
  if (hours < 24) return `hace ${hours}h`;
  return `hace ${Math.floor(hours / 24)}d`;
}

import Link from "next/link";

export default function DealCard({ deal }: { deal: Deal }) {
  const discount = discountPercent(deal.price, deal.original_price);

  return (
    <Link
      href={`/ofertas/${deal.slug}`}
      className="flex gap-4 rounded-xl border border-black/10 p-4 transition-colors hover:border-brand-pink-400 dark:border-white/10"
    >
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-black/5 dark:bg-white/10">
        {deal.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={deal.image_url} alt={deal.title} className="h-full w-full object-cover" />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{deal.title}</p>
        <div className="mt-1 flex items-center gap-2">
          {deal.price !== null && (
            <span className="text-base font-medium text-brand-amber-800 dark:text-brand-amber-100">
              ${deal.price.toFixed(2)}
            </span>
          )}
          {deal.original_price !== null && (
            <span className="text-sm text-black/40 line-through dark:text-white/40">
              ${deal.original_price.toFixed(2)}
            </span>
          )}
          {discount !== null && (
            <span className="rounded-md bg-brand-amber-100 px-1.5 py-0.5 text-xs text-brand-amber-900">
              -{discount}%
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-black/50 dark:text-white/50">
          {deal.store_name ?? "Tienda"} · {timeAgo(deal.created_at)}
        </p>
      </div>

      <div className="flex flex-shrink-0 flex-col items-center justify-center gap-0.5 px-1">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-brand-pink-600">
          <path d="M12 4L20 16H4L12 4Z" fill="currentColor" />
        </svg>
        <span className="text-sm font-medium">{deal.vote_score}</span>
      </div>
    </Link>
  );
}
