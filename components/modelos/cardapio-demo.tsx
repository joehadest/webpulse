"use client";

import { useMemo, useState } from "react";
import { Check, Clock, Plus, Search, ShoppingBag } from "lucide-react";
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

type Option = { id: string; name: string; price: number };
type Group = { id: string; name: string; required?: boolean; max: number; options: Option[] };
type Product = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  promo?: number;
  available: boolean;
  groups?: Group[];
};

const options = (list: [string, number][]): Option[] => list.map(([name, price]) => ({ id: name, name, price }));

const burgerGroups: Group[] = [
  { id: "ponto", name: "Ponto da carne", required: true, max: 1, options: options([["Ao ponto", 0], ["Bem passado", 0]]) },
  { id: "extras", name: "Adicionais", max: 3, options: options([["Bacon", 400], ["Cheddar", 300], ["Ovo", 250]]) },
];

const CATEGORIES = ["Lanches", "Porções", "Bebidas", "Sobremesas"];

const PRODUCTS: Product[] = [
  { id: "burger", category: "Lanches", name: "X-Pulse", description: "Pão tostado, carne de 150 g, queijo, alface e tomate.", price: 2490, available: true, groups: burgerGroups },
  { id: "duplo", category: "Lanches", name: "X-Pulse Duplo", description: "Duas carnes, queijo em dobro, alface e tomate.", price: 3290, promo: 2990, available: true, groups: burgerGroups },
  { id: "fritas", category: "Porções", name: "Batata frita", description: "Crocante e sequinha.", price: 1800, available: true, groups: [{ id: "tam", name: "Tamanho", required: true, max: 1, options: options([["Média", 0], ["Grande", 800]]) }] },
  { id: "aneis", category: "Porções", name: "Anéis de cebola", description: "Empanados, com molho da casa.", price: 1990, available: true },
  { id: "refri", category: "Bebidas", name: "Refrigerante 400 ml", description: "Bem gelado.", price: 700, available: true, groups: [{ id: "sabor", name: "Sabor", required: true, max: 1, options: options([["Cola", 0], ["Guaraná", 0], ["Limão", 0]]) }] },
  { id: "suco", category: "Bebidas", name: "Suco de laranja", description: "Feito na hora.", price: 950, available: true },
  { id: "chopp", category: "Bebidas", name: "Chopp 400 ml", description: "Caneca gelada.", price: 1100, available: true },
  { id: "pudim", category: "Sobremesas", name: "Pudim", description: "Com calda de caramelo.", price: 1000, available: true },
  { id: "sundae", category: "Sobremesas", name: "Sundae", description: "Três bolas e cereja.", price: 1400, available: true, groups: [{ id: "calda", name: "Cobertura", required: true, max: 1, options: options([["Chocolate", 0], ["Morango", 0], ["Caramelo", 0]]) }] },
];

const image = (id: string) => `/modelos/${id}.webp`;
const priceOf = (product: Product) => product.promo ?? product.price;

type CartItem = { key: string; productId: string; name: string; extras: string[]; notes: string; unit: number; qty: number };

type Status = "recebido" | "preparo" | "pronto" | "entregue";
const FLOW: Status[] = ["recebido", "preparo", "pronto", "entregue"];
const STATUS_LABEL: Record<Status, string> = { recebido: "Recebido", preparo: "Em preparo", pronto: "Pronto", entregue: "Entregue" };
const NEXT_ACTION: Record<Exclude<Status, "entregue">, string> = { recebido: "Iniciar preparo", preparo: "Marcar como pronto", pronto: "Entregar" };
const STATUS_DOT: Record<Status, string> = { recebido: "bg-sky-400", preparo: "bg-amber-400", pronto: "bg-emerald-400", entregue: "bg-white/40" };

type Order = { id: number; table: string; name: string; notes: string; items: CartItem[]; status: Status; mine?: boolean; fresh?: boolean };

const line = (productId: string, qty: number, extras: string[] = []): CartItem => {
  const product = PRODUCTS.find((p) => p.id === productId)!;
  return { key: `${productId}-${extras.join()}`, productId, name: product.name, extras, notes: "", unit: priceOf(product), qty };
};

const START_ORDERS: Order[] = [
  { id: 101, table: "Mesa 3", name: "", notes: "", status: "preparo", items: [line("burger", 2, ["Ao ponto"]), line("refri", 2, ["Cola"])] },
  { id: 102, table: "Mesa 5", name: "", notes: "", status: "recebido", items: [line("fritas", 1, ["Média"]), line("chopp", 2)] },
];

/** Vendas de exemplo já feitas no dia, antes dos pedidos da demonstração. */
const BASE_SALES = { total: 128450, orders: 31, sold: { chopp: 42, burger: 27, fritas: 19, refri: 18, pudim: 8 } as Record<string, number> };

const orderTotal = (order: Order) => order.items.reduce((sum, item) => sum + item.unit * item.qty, 0);

export function CardapioDemo({ plan, included }: { plan: DemoPlan; included: string[] }) {
  const [view, setView] = useState<DemoView>("cliente");
  const [products, setProducts] = useState(PRODUCTS);
  const [orders, setOrders] = useState(START_ORDERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [trackingId, setTrackingId] = useState<number | null>(null);

  const changeView = (next: DemoView) => {
    // Ao sair do painel, os pedidos já vistos deixam de ser novidade.
    if (view === "painel") setOrders((list) => list.map((order) => ({ ...order, fresh: false })));
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const sendOrder = (table: string, name: string, notes: string) => {
    const id = Math.max(...orders.map((order) => order.id)) + 1;
    setOrders((list) => [...list, { id, table, name, notes, items: cart, status: "recebido", mine: true, fresh: true }]);
    setCart([]);
    setTrackingId(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <DemoShell
      modelo="Cardápio digital"
      ownerLabel="O que você controla"
      view={view}
      onView={changeView}
      badge={view === "painel" ? 0 : orders.filter((order) => order.fresh).length}
      plan={plan}
    >
      {view === "cliente" ? (
        <Customer
          products={products}
          cart={cart}
          setCart={setCart}
          onSend={sendOrder}
          tracking={orders.find((order) => order.id === trackingId) ?? null}
          onCloseTracking={() => setTrackingId(null)}
          onOwner={() => changeView("painel")}
        />
      ) : (
        <Owner products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} included={included} />
      )}
    </DemoShell>
  );
}

/* ------------------------------------------------------------------ cliente */

function Customer({
  products,
  cart,
  setCart,
  onSend,
  tracking,
  onCloseTracking,
  onOwner,
}: {
  products: Product[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onSend: (table: string, name: string, notes: string) => void;
  tracking: Order | null;
  onCloseTracking: () => void;
  onOwner: () => void;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const [step, setStep] = useState<"cart" | "table" | null>(null);

  const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const term = normalize(search.trim());
  const visible = products.filter(
    (product) =>
      product.available &&
      (term ? normalize(`${product.name} ${product.description}`).includes(term) : !category || product.category === category),
  );
  const groups = CATEGORIES.map((name) => ({ name, items: visible.filter((p) => p.category === name) })).filter((g) => g.items.length);

  // Itens que saíram do cardápio enquanto estavam no carrinho não são enviados.
  const available = cart.filter((item) => products.find((p) => p.id === item.productId)?.available);
  const count = available.reduce((sum, item) => sum + item.qty, 0);
  const total = available.reduce((sum, item) => sum + item.unit * item.qty, 0);

  return (
    <div className="pb-28">
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.18),transparent_60%)]" />
        <div className="relative mx-auto max-w-5xl px-4 py-7 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-black">
              <WebPulseLogo size={44} className="h-11 w-11" />
            </span>
            <div className="min-w-0">
              <p className="mono text-[10px] uppercase tracking-[0.2em] text-sky-300">Cardápio da mesa</p>
              <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-1 sm:text-3xl">Lanchonete WebPulse</h1>
            </div>
          </div>
          <p className="mt-4 text-sm text-2">Escolha seus favoritos e faça o pedido por aqui.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-emerald-300">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Aberto agora
            </span>
            <span className="text-3">Pedidos na mesa</span>
          </div>
        </div>
      </section>

      <div className="sticky top-[113px] z-30 border-b border-[var(--line)] bg-background/95 backdrop-blur-xl md:top-[65px]">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-8">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-3" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="O que você quer hoje?"
              aria-label="Buscar no cardápio"
              className="field pl-11"
            />
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[null, ...CATEGORIES].map((name) => (
              <button
                key={name ?? "tudo"}
                type="button"
                aria-pressed={!term && category === name}
                onClick={() => {
                  setCategory(name);
                  setSearch("");
                }}
                className={demoChip(!term && category === name)}
              >
                {name ?? "Tudo"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {tracking && <Tracking order={tracking} onClose={onCloseTracking} onOwner={onOwner} />}

        {groups.length === 0 && <p className="py-12 text-center text-sm text-3">Nenhum item encontrado.</p>}

        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.name} aria-label={group.name}>
              <h2 className="mb-3 flex items-center gap-3 text-base font-semibold text-1">
                {group.name}
                <span aria-hidden className="h-px flex-1 bg-[var(--line)]" />
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {group.items.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(product)}
                      className={cn(demoCard, "flex h-full w-full items-center gap-3 p-3 text-left transition-colors hover:border-sky-400/40 sm:p-4")}
                    >
                      <span className="flex min-w-0 flex-1 flex-col self-stretch">
                        <span className="text-sm font-semibold text-1 sm:text-base">{product.name}</span>
                        <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-3 sm:text-sm">{product.description}</span>
                        <span className="mt-auto flex items-center gap-2 pt-3">
                          <span className="tabular text-sm font-bold text-sky-300 sm:text-base">{formatBRL(priceOf(product))}</span>
                          {product.promo && <span className="tabular text-xs text-3 line-through">{formatBRL(product.price)}</span>}
                        </span>
                      </span>
                      <span className="relative block h-24 w-24 shrink-0 rounded-xl bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.16),rgba(255,255,255,0.03)_70%)] sm:h-28 sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image(product.id)} alt="" width={480} height={480} loading="lazy" className="h-full w-full object-contain" />
                        <span aria-hidden className="absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-black/80 text-sky-300">
                          <Plus className="h-4 w-4" />
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {count > 0 && !step && (
        <button
          type="button"
          onClick={() => setStep("cart")}
          className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto flex h-14 max-w-md items-center justify-between rounded-2xl bg-sky-400 px-5 text-sm font-bold text-neutral-950 shadow-[0_12px_32px_rgba(56,189,248,0.35)] hover:bg-sky-300"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-xs text-sky-300">{count}</span>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            Ver pedido
          </span>
          <span className="tabular">{formatBRL(total)}</span>
        </button>
      )}

      {selected && (
        <ProductSheet
          product={selected}
          onClose={() => setSelected(null)}
          onAdd={(item) => {
            setCart((list) => {
              const same = list.find((other) => other.key === item.key);
              return same
                ? list.map((other) => (other === same ? { ...other, qty: other.qty + item.qty } : other))
                : [...list, item];
            });
            setSelected(null);
          }}
        />
      )}

      {step && (
        <OrderSheet
          step={step}
          setStep={setStep}
          items={available}
          total={total}
          onQty={(key, qty) => setCart((list) => list.flatMap((item) => (item.key !== key ? [item] : qty > 0 ? [{ ...item, qty }] : [])))}
          onSend={(table, name, notes) => {
            setStep(null);
            onSend(table, name, notes);
          }}
        />
      )}
    </div>
  );
}

function Tracking({ order, onClose, onOwner }: { order: Order; onClose: () => void; onOwner: () => void }) {
  const current = FLOW.indexOf(order.status);
  return (
    <section aria-live="polite" className="mb-8 rounded-2xl border border-sky-400/30 bg-sky-400/[0.07] p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-1">
        <Clock className="h-4 w-4 text-sky-300" aria-hidden />
        Pedido #{order.id} · {order.table}
      </p>
      <ol className="mt-4 grid grid-cols-4 gap-1.5">
        {FLOW.map((status, i) => (
          <li key={status} aria-current={i === current ? "step" : undefined}>
            <span className={cn("block h-1.5 rounded-full", i <= current ? "bg-sky-400" : "bg-white/10")} />
            <span className={cn("mt-2 block text-[11px] sm:text-xs", i <= current ? "text-1" : "text-3")}>{STATUS_LABEL[status]}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-2">Mude o status no painel e veja este acompanhamento andar.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onOwner} className="min-h-10 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-neutral-950 hover:bg-sky-300">
          Ver como o dono recebe
        </button>
        <button type="button" onClick={onClose} className="min-h-10 rounded-xl border border-[var(--line-strong)] px-4 text-[13px] font-semibold text-2 hover:text-white">
          Ocultar
        </button>
      </div>
    </section>
  );
}

function ProductSheet({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (item: CartItem) => void }) {
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const groups = product.groups ?? [];

  const chosen = groups.flatMap((group) => group.options.filter((option) => picked[group.id]?.includes(option.id)));
  const unit = priceOf(product) + chosen.reduce((sum, option) => sum + option.price, 0);
  const missing = groups.find((group) => group.required && !picked[group.id]?.length);

  const toggle = (group: Group, id: string) =>
    setPicked((state) => {
      const list = state[group.id] ?? [];
      if (group.max === 1) return { ...state, [group.id]: [id] };
      if (list.includes(id)) return { ...state, [group.id]: list.filter((other) => other !== id) };
      return list.length >= group.max ? state : { ...state, [group.id]: [...list, id] };
    });

  return (
    <Sheet
      title={product.name}
      subtitle="Monte seu pedido"
      onClose={onClose}
      footer={
        <>
          {missing && <p className="mb-2 text-xs text-sky-300">Escolha uma opção em “{missing.name}” para continuar.</p>}
          <div className="flex items-center gap-3">
            <Stepper value={qty} onChange={setQty} min={1} label="quantidade" />
            <button
              type="button"
              disabled={Boolean(missing)}
              className={demoButton}
              onClick={() => {
                const extras = chosen.map((option) => option.name);
                onAdd({ key: `${product.id}-${extras.join()}-${notes.trim()}`, productId: product.id, name: product.name, extras, notes: notes.trim(), unit, qty });
              }}
            >
              Adicionar · <span className="tabular">{formatBRL(unit * qty)}</span>
            </button>
          </div>
        </>
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image(product.id)} alt={product.name} width={480} height={480} className="mx-auto h-44 w-44 object-contain" />
      <p className="mt-2 text-sm leading-relaxed text-2">{product.description}</p>

      {groups.map((group) => (
        <fieldset key={group.id} className="mt-5">
          <legend className="flex w-full items-center justify-between text-sm font-semibold text-1">
            {group.name}
            <span className="pill pill-sky">{group.required ? "Obrigatório" : `Até ${group.max}`}</span>
          </legend>
          <div className="mt-2 space-y-2">
            {group.options.map((option) => {
              const on = picked[group.id]?.includes(option.id) ?? false;
              return (
                <label
                  key={option.id}
                  className={cn("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm", on ? "border-sky-400/60 bg-sky-400/10" : "border-[var(--line)]")}
                >
                  <input
                    type={group.max === 1 ? "radio" : "checkbox"}
                    name={group.id}
                    checked={on}
                    onChange={() => toggle(group, option.id)}
                    className="h-4 w-4 accent-sky-400"
                  />
                  <span className="flex-1 text-1">{option.name}</span>
                  <span className="tabular text-xs text-3">{option.price ? `+ ${formatBRL(option.price)}` : "Incluso"}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <label className="mt-5 block">
        <span className="field-label">Alguma observação?</span>
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} maxLength={200} placeholder="Ex.: sem cebola" className="field" />
      </label>
    </Sheet>
  );
}

function OrderSheet({
  step,
  setStep,
  items,
  total,
  onQty,
  onSend,
}: {
  step: "cart" | "table";
  setStep: (step: "cart" | "table" | null) => void;
  items: CartItem[];
  total: number;
  onQty: (key: string, qty: number) => void;
  onSend: (table: string, name: string, notes: string) => void;
}) {
  const [table, setTable] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <Sheet
      title={step === "cart" ? "Seu pedido" : "Enviar para a mesa"}
      subtitle={step === "cart" ? "Confira os itens" : "O pedido aparece na hora no painel"}
      onClose={() => setStep(null)}
      footer={
        step === "cart" ? (
          <>
            <p className="mb-3 flex justify-between text-base font-bold text-1">
              <span>Total</span>
              <span className="tabular">{formatBRL(total)}</span>
            </p>
            <button type="button" disabled={!items.length} className={demoButton} onClick={() => setStep("table")}>
              Escolher mesa e enviar
            </button>
          </>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep("cart")} className="min-h-12 rounded-xl border border-[var(--line-strong)] px-4 text-sm font-semibold text-2 hover:text-white">
              Voltar
            </button>
            <button type="button" disabled={!table || !items.length} className={demoButton} onClick={() => onSend(table, name.trim(), notes.trim())}>
              Enviar pedido · <span className="tabular">{formatBRL(total)}</span>
            </button>
          </div>
        )
      }
    >
      {step === "cart" ? (
        <ul className="space-y-3">
          {items.length === 0 && <li className="py-6 text-center text-sm text-3">Seu pedido está vazio.</li>}
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image(item.productId)} alt="" width={480} height={480} className="h-14 w-14 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-1">{item.name}</p>
                {(item.extras.length > 0 || item.notes) && (
                  <p className="truncate text-xs text-3">{[...item.extras, item.notes].filter(Boolean).join(", ")}</p>
                )}
                <p className="tabular mt-0.5 text-sm text-sky-300">{formatBRL(item.unit * item.qty)}</p>
              </div>
              <Stepper value={item.qty} onChange={(qty) => onQty(item.key, qty)} label={item.name} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4">
          <label className="block">
            <span className="field-label">Mesa</span>
            <select value={table} onChange={(event) => setTable(event.target.value)} className="field">
              <option value="">Selecione a mesa…</option>
              {Array.from({ length: 8 }, (_, i) => (
                <option key={i} value={`Mesa ${i + 1}`}>
                  Mesa {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Seu nome (opcional)</span>
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="Como podemos te chamar?" className="field" />
          </label>
          <label className="block">
            <span className="field-label">Observações (opcional)</span>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} maxLength={200} className="field" />
          </label>
        </div>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------------ painel */

type Tab = "pedidos" | "resumo" | "cardapio";

function Owner({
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
  const [tab, setTab] = useState<Tab>("pedidos");

  const summary = useMemo(() => {
    const done = orders.filter((order) => order.status === "entregue");
    const total = BASE_SALES.total + done.reduce((sum, order) => sum + orderTotal(order), 0);
    const count = BASE_SALES.orders + done.length;
    const sold = { ...BASE_SALES.sold };
    done.forEach((order) => order.items.forEach((item) => (sold[item.productId] = (sold[item.productId] ?? 0) + item.qty)));
    const best = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { total, count, best };
  }, [orders]);

  const out = products.filter((product) => !product.available).length;
  const update = (id: string, patch: Partial<Product>) => setProducts((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-16 sm:px-8">
      <div className="flex items-center gap-3">
        <WebPulseLogo size={36} className="h-9 w-9" />
        <div>
          <h1 className="text-xl font-bold text-1">Painel da Lanchonete WebPulse</h1>
          <p className="text-xs text-3">Só você e sua equipe entram aqui.</p>
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {([["pedidos", "Pedidos"], ["resumo", "Visão geral"], ["cardapio", "Cardápio"]] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={demoChip(tab === id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "pedidos" && (
        <div className="mt-5 grid items-start gap-4 md:grid-cols-3">
          {FLOW.slice(0, 3).map((status) => {
            const column = orders.filter((order) => order.status === status);
            return (
              <section key={status} aria-label={STATUS_LABEL[status]} className="rounded-2xl border border-[var(--line)] bg-white/[0.02] p-3">
                <h2 className="flex items-center gap-2 px-1 pb-3 text-sm font-semibold text-1">
                  <span aria-hidden className={cn("h-2 w-2 rounded-full", STATUS_DOT[status])} />
                  {STATUS_LABEL[status]}
                  <span className="tabular ml-auto text-xs text-3">{column.length}</span>
                </h2>
                <ul className="space-y-3">
                  {column.length === 0 && <li className="py-4 text-center text-xs text-3">Nenhum pedido</li>}
                  {column.map((order) => (
                    <li key={order.id} className={cn(demoCard, "p-4", order.mine && "border-sky-400/50 shadow-[0_0_0_3px_rgba(56,189,248,0.12)]")}>
                      <p className="flex items-center justify-between text-sm font-bold text-1">
                        <span>#{order.id} · {order.table}</span>
                        {order.mine && <span className="pill pill-sky">Seu teste</span>}
                      </p>
                      {order.name && <p className="mt-0.5 text-xs text-3">{order.name}</p>}
                      <ul className="mt-3 space-y-1.5 text-xs text-2">
                        {order.items.map((item) => (
                          <li key={item.key}>
                            {item.qty}× {item.name}
                            {(item.extras.length > 0 || item.notes) && (
                              <span className="block pl-5 text-3">{[...item.extras, item.notes].filter(Boolean).join(", ")}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                      {order.notes && <p className="mt-2 text-xs text-amber-300">Obs.: {order.notes}</p>}
                      <p className="tabular mt-3 border-t border-[var(--line)] pt-3 text-sm font-semibold text-1">{formatBRL(orderTotal(order))}</p>
                      {order.status !== "entregue" && (
                        <button
                          type="button"
                          className="mt-3 min-h-10 w-full rounded-xl bg-sky-400 text-[13px] font-bold text-neutral-950 hover:bg-sky-300"
                          onClick={() =>
                            setOrders((list) =>
                              list.map((o) => (o.id === order.id ? { ...o, fresh: false, status: FLOW[FLOW.indexOf(o.status) + 1] } : o)),
                            )
                          }
                        >
                          {NEXT_ACTION[order.status]}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {tab === "resumo" && (
        <div className="mt-5 space-y-4">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Faturamento hoje", formatBRL(summary.total)],
              ["Pedidos entregues", String(summary.count)],
              ["Ticket médio", formatBRL(Math.round(summary.total / summary.count))],
              ["Itens em falta", String(out)],
            ].map(([label, value]) => (
              <div key={label} className={cn(demoCard, "p-4")}>
                <dt className="text-xs text-3">{label}</dt>
                <dd className="tabular mt-1.5 text-xl font-bold text-1">{value}</dd>
              </div>
            ))}
          </dl>
          <section className={cn(demoCard, "p-5")}>
            <h2 className="text-sm font-semibold text-1">Mais vendidos hoje</h2>
            <ul className="mt-4 space-y-3">
              {summary.best.map(([id, qty]) => (
                <li key={id} className="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="truncate text-2">{products.find((p) => p.id === id)?.name}</span>
                  <span className="h-2.5 rounded-full bg-white/[0.06]">
                    <span className="block h-full rounded-full bg-sky-400" style={{ width: `${(qty / summary.best[0][1]) * 100}%` }} />
                  </span>
                  <span className="tabular text-right text-1">{qty}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-3">Números de exemplo. Entregue um pedido na aba Pedidos para vê-los mudar.</p>
          </section>
        </div>
      )}

      {tab === "cardapio" && (
        <div className="mt-5">
          <p className="mb-3 text-sm text-2">Mude um preço ou marque um item em falta: o cardápio do cliente atualiza.</p>
          <ul className="space-y-2">
            {products.map((product) => (
              <li key={product.id} className={cn(demoCard, "flex flex-wrap items-center gap-3 p-3")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image(product.id)} alt="" width={480} height={480} loading="lazy" className={cn("h-14 w-14 shrink-0 object-contain", !product.available && "opacity-35 grayscale")} />
                <div className="min-w-[8rem] flex-1">
                  <p className="text-sm font-semibold text-1">{product.name}</p>
                  <p className="text-xs text-3">
                    {product.category}
                    {product.promo ? ` · em promoção por ${formatBRL(product.promo)}` : ""}
                  </p>
                </div>
                <Stepper
                  value={product.price}
                  step={100}
                  min={(product.promo ?? 0) + 100}
                  max={99900}
                  label={`preço de ${product.name}`}
                  format={formatBRL}
                  onChange={(price) => update(product.id, { price })}
                />
                <button
                  type="button"
                  role="switch"
                  aria-checked={product.available}
                  aria-label={`${product.name} disponível`}
                  onClick={() => update(product.id, { available: !product.available })}
                  className={cn(
                    "inline-flex min-h-10 w-32 items-center justify-center gap-1.5 rounded-xl border text-[13px] font-semibold",
                    product.available ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-red-400/30 bg-red-400/10 text-red-300",
                  )}
                >
                  {product.available && <Check className="h-3.5 w-3.5" aria-hidden />}
                  {product.available ? "Disponível" : "Em falta"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AlsoIncluded items={included} />
    </div>
  );
}
