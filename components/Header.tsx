import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-brand-pink-900">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="leading-tight">
          <span className="block text-base font-medium text-brand-pink-100">
            Ahorrando
          </span>
          <span className="-mt-1 block text-base font-medium text-white">
            con Pina
          </span>
        </Link>
        <nav className="hidden gap-6 text-sm text-brand-pink-100 sm:flex">
          <Link href="/" className="hover:text-white">Ofertas</Link>
          <Link href="/tiendas" className="hover:text-white">Tiendas</Link>
          <Link href="/comunidad" className="hover:text-white">Comunidad</Link>
        </nav>
        <Link
          href="/enviar"
          className="rounded-lg bg-brand-amber-100 px-4 py-2 text-sm font-medium text-brand-amber-900 hover:bg-brand-amber-100/90"
        >
          Enviar oferta
        </Link>
      </div>
    </header>
  );
}
