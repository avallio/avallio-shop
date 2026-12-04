// Aparece na hora ao clicar em comprar, enquanto o checkout busca frete, pagamento e carrinho no servidor.
export default function CheckoutLoading() {
  return (
    <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 small:grid-cols-2 small:px-6" aria-busy="true" role="status">
      <div className="bg-[var(--checkout-summary-bg)] h-14 small:hidden" />
      <main className="w-full px-4 pb-12 pt-6 small:justify-self-end small:max-w-[580px] small:px-0 small:pr-10 small:pt-12">
        <div className="flex flex-col gap-y-4">
          <div className="h-8 w-1/3 animate-pulse rounded bg-gray-200" />
          <div className="h-12 w-full animate-pulse rounded bg-gray-100" />
          <div className="h-12 w-full animate-pulse rounded bg-gray-100" />
          <div className="h-12 w-2/3 animate-pulse rounded bg-gray-100" />
          <div className="h-12 w-full animate-pulse rounded bg-gray-100" />
        </div>
      </main>
      <aside className="hidden w-full pt-12 small:block small:pl-10">
        <div className="h-72 w-full animate-pulse rounded bg-gray-100" />
      </aside>
    </div>
  )
}
