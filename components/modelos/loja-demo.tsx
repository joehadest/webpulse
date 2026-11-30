"use client";

import { useState } from "react";
import { Check, Package, ShoppingCart } from "lucide-react";
import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import {
  AlsoIncluded,
  DemoShell,
  Sheet,
  Stepper,
  demoButton,
  demoCard,
  demoChip,
  type DemoPlan,
  type DemoView,
} from "@/components/modelos/demo-ui";
import { formatBRL } from "@/lib/catalog-format";
import { cn } from "@/lib/utils";

type Color = { name: string; hex: string; image: string };
type Product = {
  id: string;
  category: "Vestuário" | "Acessórios";
  name: string;
  description: string;
  price: number;
  stock: number;
  sizes: string[];
  colors: Color[];
};

const color = (name: string, hex: string, image: string): Color => ({ name, hex, image: `/modelos/${image}.webp` });
const CLOTHES = ["P", "M", "G", "GG"];

const PRODUCTS: Product[] = [
  {
    id: "camiseta",
    category: "Vestuário",
    name: "Camiseta Pulse",
    description: "Malha de algodão com a marca estampada no peito.",
    price: 6990,
    stock: 24,
    sizes: CLOTHES,
    colors: [color("Preta", "#171a20", "camiseta-preta"), color("Branca", "#e5e9ee", "camiseta-branca"), color("Azul", "#0b5c94", "camiseta-azul")],
  },
  { id: "moletom", category: "Vestuário", name: "Moletom Pulse", description: "Capuz, bolso canguru e punho reforçado.", price: 15990, stock: 4, sizes: ["M", "G", "GG"], colors: [color("Grafite", "#2b3340", "moletom")] },
  { id: "bone", category: "Acessórios", name: "Boné aba reta", description: "Ajuste traseiro, tamanho único.", price: 5990, stock: 12, sizes: [], colors: [color("Preto e azul", "#171c26", "bone")] },
  { id: "caneca", category: "Acessórios", name: "Caneca de cerâmica", description: "325 ml, pode ir ao micro-ondas.", price: 3990, stock: 30, sizes: [], colors: [color("Branca", "#eef3f7", "caneca")] },
  { id: "garrafa", category: "Acessórios", name: "Garrafa térmica", description: "Aço inox, 600 ml.", price: 7990, stock: 0, sizes: [], colors: [color("Azul", "#0b4f7d", "garrafa")] },
  { id: "ecobag", category: "Acessórios", name: "Ecobag", description: "Lona resistente para o dia a dia.", price: 3490, stock: 18, sizes: [], colors: [color("Cru", "#d9cdb4", "ecobag")] },
];

type CartItem = { key: string; productId: string; name: string; detail: string; image: string; price: number; qty: number };

const STATUSES = ["Pendente", "Pago", "Enviado", "Cancelado"] as const;
type Status = (typeof STATUSES)[number];
const STATUS_PILL: Record<Status, string> = { Pendente: "pill-amber", Pago: "pill-green", Enviado: "pill-sky", Cancelado: "pill-red" };

type Order = { id: number; customer: string; items: CartItem[]; status: Status; mine?: boolean; fresh?: boolean };

const line = (productId: string, qty: number, size = ""): CartItem => {
  const product = PRODUCTS.find((p) => p.id === productId)!;
  const first = product.colors[0];
  return { key: `${productId}-${size}`, productId, name: product.name, detail: [size, first.name].filter(Boolean).join(" · "), image: first.image, price: product.price, qty };
};

const START_ORDERS: Order[] = [
  { id: 1041, customer: "Cliente de exemplo A", status: "Enviado", items: [line("caneca", 2)] },
  { id: 1042, customer: "Cliente de exemplo B", status: "Pago", items: [line("camiseta", 1, "M"), line("bone", 1)] },
  { id: 1043, customer: "Cliente de exemplo C", status: "Pendente", items: [line("ecobag", 1)] },
];

const orderTotal = (order: Order) => order.items.reduce((sum, item) => sum + item.price * item.qty, 0);

export function LojaDemo({ plan, included }: { plan: DemoPlan; included: string[] }) {
  const [view, setView] = useState<DemoView>("cliente");
  const [products, setProducts] = useState(PRODUCTS);
  const [orders, setOrders] = useState(START_ORDERS);
  const [cart, setCart] = useState<CartItem[]>([]);

  const changeView = (next: DemoView) => {
    if (view === "painel") setOrders((list) => list.map((order) => ({ ...order, fresh: false })));
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const pay = (items: CartItem[]) => {
    const id = Math.max(...orders.map((order) => order.id)) + 1;
    setOrders((list) => [...list, { id, customer: "Você (teste)", items, status: "Pago", mine: true, fresh: true }]);
    setCart([]);
    return id;
  };

  return (
    <DemoShell
      modelo="Loja virtual"
      ownerLabel="O que você controla"
      view={view}
      onView={changeView}
      badge={view === "painel" ? 0 : orders.filter((order) => order.fresh).length}
      plan={plan}
    >
      {view === "cliente" ? (
        <Store products={products} cart={cart} setCart={setCart} orders={orders.filter((order) => order.mine)} onPay={pay} onOwner={() => changeView("painel")} />
      ) : (
        <Admin products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} included={included} />
      )}
    </DemoShell>
  );
}

/* ------------------------------------------------------------------ cliente */

type Panel = "cart" | "checkout" | "done" | "orders" | null;

function Store({
  products,
  cart,
  setCart,
  orders,
  onPay,
  onOwner,
}: {
  products: Product[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  orders: Order[];
  onPay: (items: CartItem[]) => number;
  onOwner: () => void;
}) {
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [sort, setSort] = useState("recent");
  const [selected, setSelected] = useState<Product | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [paidId, setPaidId] = useState<number | null>(null);

  const visible = products.filter((p) => (!category || p.category === category) && (!size || p.sizes.includes(size)));
  if (sort === "asc") visible.sort((a, b) => a.price - b.price);
  if (sort === "desc") visible.sort((a, b) => b.price - a.price);

  // O estoque pode ter mudado no painel: o carrinho respeita o que sobrou.
  const stockOf = (id: string) => products.find((p) => p.id === id)?.stock ?? 0;
  const inCart = (id: string) => cart.filter((item) => item.productId === id).reduce((sum, item) => sum + item.qty, 0);
  const items = cart.filter((item) => stockOf(item.productId) > 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="pb-16">
      <div className="sticky top-[113px] z-30 border-b border-[var(--line)] bg-background/95 backdrop-blur-xl md:top-[65px]">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-8">
          <WebPulseLogo size={36} className="h-9 w-9 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-sm font-bold text-1">Loja WebPulse</span>
          {orders.length > 0 && (
            <button type="button" onClick={() => setPanel("orders")} aria-label="Meus pedidos" className="flex h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] px-3.5 text-[13px] font-semibold text-2 hover:text-white">
              <Package className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Meus pedidos</span>
            </button>
          )}
          <button type="button" onClick={() => setPanel("cart")} className="flex h-11 items-center gap-2 rounded-full bg-sky-400 px-4 text-[13px] font-bold text-neutral-950 hover:bg-sky-300">
            <ShoppingCart className="h-4 w-4" aria-hidden />
            <span className="sr-only">Carrinho: </span>
            {count ? <span className="tabular">{count} · {formatBRL(total)}</span> : "Vazio"}
          </button>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.2),transparent_65%)]" />
        <div className="relative mx-auto max-w-5xl px-4 py-10 text-center sm:py-14">
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-1 sm:text-5xl">
            Vista a sua <span className="text-sky-400">marca.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-2">
            Coleção de exemplo da Loja WebPulse. No seu sistema, entram os seus produtos.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        <div className={cn(demoCard, "flex flex-wrap items-end gap-x-6 gap-y-4 p-4")}>
          <Filter label="Categoria" options={["", "Vestuário", "Acessórios"]} empty="Todas" value={category} onChange={setCategory} />
          <Filter label="Tamanho" options={["", ...CLOTHES]} empty="Todos" value={size} onChange={setSize} />
          <label className="block w-full sm:ml-auto sm:w-48">
            <span className="field-label">Ordenar</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="field">
              <option value="recent">Mais recentes</option>
              <option value="asc">Menor preço</option>
              <option value="desc">Maior preço</option>
            </select>
          </label>
        </div>

        {visible.length === 0 && <p className="py-12 text-center text-sm text-3">Nenhum produto com esses filtros.</p>}

        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {visible.map((product) => (
            <li key={product.id} className={cn(demoCard, "flex flex-col overflow-hidden")}>
              <div className="relative aspect-square bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.17),rgba(255,255,255,0.025)_70%)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.colors[0].image} alt={product.name} width={480} height={480} loading="lazy" className={cn("h-full w-full object-contain p-3", !product.stock && "opacity-40 grayscale")} />
                {product.stock === 0 && <span className="pill pill-muted absolute left-3 top-3">Esgotado</span>}
                {product.stock > 0 && product.stock <= 5 && <span className="pill pill-amber absolute left-3 top-3">Últimas {product.stock}</span>}
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <p className="mono text-[10px] uppercase tracking-[0.08em] text-3">{product.category}</p>
                <h2 className="mt-1 text-sm font-semibold leading-snug text-1 sm:text-base">{product.name}</h2>
                <p className="tabular mt-1.5 text-lg font-bold text-1">{formatBRL(product.price)}</p>
                <button
                  type="button"
                  disabled={!product.stock}
                  onClick={() => setSelected(product)}
                  className="mt-3 min-h-11 w-full rounded-xl bg-sky-400 text-[13px] font-bold text-neutral-950 hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-white/[0.07] disabled:text-white/40"
                >
                  {product.stock ? "Ver detalhes" : "Esgotado"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {selected && (
        <ProductSheet
          product={selected}
          left={selected.stock - inCart(selected.id)}
          onClose={() => setSelected(null)}
          onAdd={(item) => {
            setCart((list) => {
              const same = list.find((other) => other.key === item.key);
              return same
                ? list.map((other) => (other === same ? { ...other, qty: other.qty + item.qty } : other))
                : [...list, item];
            });
            setSelected(null);
            setPanel("cart");
          }}
        />
      )}

      {panel === "cart" && (
        <Sheet
          title="Carrinho"
          onClose={() => setPanel(null)}
          footer={
            <>
              <Total value={total} />
              <button type="button" disabled={!items.length} className={demoButton} onClick={() => setPanel("checkout")}>
                Finalizar compra
              </button>
            </>
          }
        >
          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-3">Seu carrinho está vazio.</p>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                  <ItemSummary item={item} />
                  <Stepper
                    value={item.qty}
                    max={item.qty + stockOf(item.productId) - inCart(item.productId)}
                    label={item.name}
                    onChange={(qty) => setCart((list) => list.flatMap((other) => (other.key !== item.key ? [other] : qty > 0 ? [{ ...other, qty }] : [])))}
                  />
                </li>
              ))}
            </ul>
          )}
        </Sheet>
      )}

      {panel === "checkout" && (
        <Sheet
          title="Finalizar compra"
          subtitle="Dados de entrega"
          onClose={() => setPanel(null)}
          footer={
            <>
              <Total value={total} />
              <button
                type="button"
                className={demoButton}
                onClick={() => {
                  setPaidId(onPay(items));
                  setPanel("done");
                }}
              >
                Simular pagamento pelo Mercado Pago
              </button>
            </>
          }
        >
          <div className="space-y-4">
            {[
              ["Nome completo", "Cliente de exemplo"],
              ["E-mail", "cliente@exemplo.com"],
              ["Endereço de entrega", "Rua de Exemplo, 100 — Centro"],
            ].map(([label, value]) => (
              <label key={label} className="block">
                <span className="field-label">{label}</span>
                <input value={value} readOnly className="field" />
              </label>
            ))}
            <p className="text-xs leading-relaxed text-3">
              No seu sistema, o cliente preenche os dados e paga no Mercado Pago (Pix ou cartão). Aqui os campos são fixos e nada é cobrado.
            </p>
          </div>
        </Sheet>
      )}

      {panel === "done" && (
        <Sheet
          title="Pagamento simulado"
          onClose={() => setPanel(null)}
          footer={
            <button type="button" className={demoButton} onClick={onOwner}>
              Ver o pedido no painel
            </button>
          }
        >
          <div className="py-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
              <Check className="h-7 w-7" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold text-1">Pedido #{paidId} confirmado</p>
            <p className="mt-1.5 text-sm text-2">O cliente acompanha em “Meus pedidos” e você recebe no painel.</p>
          </div>
        </Sheet>
      )}

      {panel === "orders" && (
        <Sheet title="Meus pedidos" subtitle="O status muda quando o lojista atualiza" onClose={() => setPanel(null)}>
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order.id} className="rounded-xl border border-[var(--line)] p-4">
                <p className="flex items-center justify-between text-sm font-bold text-1">
                  #{order.id}
                  <span className={cn("pill", STATUS_PILL[order.status])}>{order.status}</span>
                </p>
                <p className="mt-2 text-xs text-2">{order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}</p>
                <p className="tabular mt-2 text-sm text-sky-300">{formatBRL(orderTotal(order))}</p>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  );
}

function Filter({ label, options, empty, value, onChange }: { label: string; options: string[]; empty: string; value: string; onChange: (value: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="field-label">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button key={option || empty} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={demoChip(value === option)}>
            {option || empty}
          </button>
        ))}
      </div>
    </div>
  );
}

function ItemSummary({ item }: { item: CartItem }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt="" width={480} height={480} className="h-14 w-14 shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-1">{item.name}</p>
        <p className="truncate text-xs text-3">{item.detail}</p>
        <p className="tabular mt-0.5 text-sm text-sky-300">{formatBRL(item.price * item.qty)}</p>
      </div>
    </>
  );
}

function Total({ value }: { value: number }) {
  return (
    <p className="mb-3 flex justify-between text-base font-bold text-1">
      <span>Total</span>
      <span className="tabular">{formatBRL(value)}</span>
    </p>
  );
}

function ProductSheet({ product, left, onClose, onAdd }: { product: Product; left: number; onClose: () => void; onAdd: (item: CartItem) => void }) {
  const [chosen, setChosen] = useState(product.colors[0]);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const needsSize = product.sizes.length > 0 && !size;

  return (
    <Sheet
      title={product.name}
      subtitle={left > 0 ? `${left} em estoque` : "Todo o estoque já está no carrinho"}
      onClose={onClose}
      footer={
        <>
          {needsSize && <p className="mb-2 text-xs text-sky-300">Escolha o tamanho para continuar.</p>}
          <div className="flex items-center gap-3">
            <Stepper value={qty} onChange={setQty} min={1} max={Math.max(1, left)} label="quantidade" />
            <button
              type="button"
              disabled={needsSize || left <= 0}
              className={demoButton}
              onClick={() =>
                onAdd({
                  key: `${product.id}-${size}-${chosen.name}`,
                  productId: product.id,
                  name: product.name,
                  detail: [size, chosen.name].filter(Boolean).join(" · "),
                  image: chosen.image,
                  price: product.price,
                  qty,
                })
              }
            >
              Adicionar · <span className="tabular">{formatBRL(product.price * qty)}</span>
            </button>
          </div>
        </>
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={chosen.image} alt={`${product.name}, cor ${chosen.name}`} width={480} height={480} className="mx-auto h-56 w-56 object-contain" />
      <p className="mt-2 text-sm leading-relaxed text-2">{product.description}</p>

      <div role="group" aria-label="Cor" className="mt-5">
        <p className="field-label">Cor: {chosen.name}</p>
        <div className="flex gap-3">
          {product.colors.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={chosen === option}
              aria-label={option.name}
              onClick={() => setChosen(option)}
              className={cn("h-10 w-10 rounded-full border border-white/25", chosen === option && "ring-2 ring-sky-400 ring-offset-2 ring-offset-[var(--surface-raised)]")}
              style={{ backgroundColor: option.hex }}
            />
          ))}
        </div>
      </div>

      {product.sizes.length > 0 && (
        <div className="mt-5">
          <Filter label="Tamanho" options={product.sizes} empty="" value={size} onChange={setSize} />
        </div>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------------ painel */

function Admin({
  products,
  setProducts,
  orders,
  setOrders,
  included,
}: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  included: string[];
}) {
  const [tab, setTab] = useState<"pedidos" | "produtos">("pedidos");
  const update = (id: string, patch: Partial<Product>) => setProducts((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-16 sm:px-8">
      <div className="flex items-center gap-3">
        <WebPulseLogo size={36} className="h-9 w-9" />
        <div>
          <h1 className="text-xl font-bold text-1">Painel da Loja WebPulse</h1>
          <p className="text-xs text-3">Só você e sua equipe entram aqui.</p>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        {([["pedidos", "Pedidos"], ["produtos", "Produtos"]] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={demoChip(tab === id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "pedidos" ? (
        <ul className="mt-5 grid items-start gap-3 md:grid-cols-2">
          {[...orders].reverse().map((order) => (
            <li key={order.id} className={cn(demoCard, "p-4", order.mine && "border-sky-400/50 shadow-[0_0_0_3px_rgba(56,189,248,0.12)]")}>
              <p className="flex items-center justify-between gap-3 text-sm font-bold text-1">
                <span>#{order.id} · {order.customer}</span>
                <span className={cn("pill", STATUS_PILL[order.status])}>{order.status}</span>
              </p>
              <ul className="mt-3 space-y-1 text-xs text-2">
                {order.items.map((item) => (
                  <li key={item.key}>
                    {item.qty}× {item.name} <span className="text-3">({item.detail})</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
                <span className="tabular text-sm font-semibold text-1">{formatBRL(orderTotal(order))}</span>
                <select
                  aria-label={`Status do pedido ${order.id}`}
                  value={order.status}
                  onChange={(event) =>
                    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, fresh: false, status: event.target.value as Status } : o)))
                  }
                  className="field w-40"
                >
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5">
          <p className="mb-3 text-sm text-2">Mude preço ou estoque: a loja atualiza. Com estoque zero, o produto aparece como esgotado.</p>
          <ul className="space-y-2">
            {products.map((product) => (
              <li key={product.id} className={cn(demoCard, "flex flex-wrap items-center gap-3 p-3")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.colors[0].image} alt="" width={480} height={480} loading="lazy" className="h-14 w-14 shrink-0 object-contain" />
                <div className="min-w-[8rem] flex-1">
                  <p className="text-sm font-semibold text-1">{product.name}</p>
                  <p className="text-xs text-3">{product.stock ? `${product.stock} em estoque` : "Esgotado"}</p>
                </div>
                <Stepper value={product.price} step={500} min={490} max={99990} format={formatBRL} label={`preço de ${product.name}`} onChange={(price) => update(product.id, { price })} />
                <Stepper value={product.stock} max={999} label={`estoque de ${product.name}`} onChange={(stock) => update(product.id, { stock })} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <AlsoIncluded items={included} />
    </div>
  );
}
