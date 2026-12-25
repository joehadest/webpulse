"use client";

import Image from "next/image";
import {
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  type CSSProperties,
  type FocusEvent,
} from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Minus, Plus } from "lucide-react";
import { ProjectLink } from "./project-link";
import { BASE_SALES, image, priceOf, PRODUCTS } from "@/lib/cardapio";
import { formatBRL } from "@/lib/catalog-format";
import { whatsappLink } from "@/lib/site-config";
import styles from "./live-order.module.css";

/** The dishes on the phone, and what each one takes from the stock room. */
const dishes = (
  [
    ["duplo", "carne", 2],
    ["fritas", "batata", 1],
    ["chopp", "chopp", 1],
  ] as const
).map(([id, good, uses]) => {
  const product = PRODUCTS.find((item) => item.id === id)!;
  return { id, good, uses, name: product.name, price: priceOf(product) };
});
const goods = { carne: "Carne", batata: "Batata", chopp: "Chopp" };

type Dish = (typeof dishes)[number];
type Items = Partial<Record<Dish["id"], number>>;
type Stock = Record<Dish["good"], number>;
type Way = 1 | -1;
type Order = {
  id: number;
  table: string;
  items: Items;
  /** The light crosses the W while an order is "sent", and back while "ready". */
  stage: "sent" | "kitchen" | "ready" | "told";
  mine?: boolean;
};
type State = {
  cart: Items;
  /** Newest first. */
  orders: Order[];
  cash: number;
  stock: Stock;
  /** What the last order added to the till and took from the stock. */
  last?: { id: number; cash: number; used: Stock };
  lights: { id: number; way: Way }[];
  /** Where the example order is "touching" the screen. */
  press?: Dish["id"] | "send";
  /** False while only the example order has played. */
  touched: boolean;
};

const start: State = {
  cart: {},
  orders: [
    { id: 102, table: "Mesa 5", items: { fritas: 1, chopp: 2 }, stage: "kitchen" },
    { id: 101, table: "Mesa 3", items: { duplo: 2 }, stage: "kitchen" },
  ],
  cash: BASE_SALES.total,
  stock: { carne: 94, batata: 38, chopp: 8 },
  lights: [],
  touched: false,
};

const priceIn = (items: Items) =>
  dishes.reduce((sum, dish) => sum + dish.price * (items[dish.id] ?? 0), 0);
const usedBy = (items: Items) => {
  const used: Stock = { carne: 0, batata: 0, chopp: 0 };
  for (const dish of dishes) used[dish.good] += dish.uses * (items[dish.id] ?? 0);
  return used;
};
/** How many more can be ordered, counting the cart and the orders on their way. */
const left = (state: State, { good, uses }: Dish) => {
  const promised = [
    state.cart,
    ...state.orders.flatMap((o) => (o.stage === "sent" ? [o.items] : [])),
  ].reduce((sum, items) => sum + usedBy(items)[good], 0);
  return Math.floor((state.stock[good] - promised) / uses);
};

type Action =
  | { type: "add" | "take"; dish: Dish["id"] }
  | { type: "send" | "arrive" | "ready" | "told"; id: number }
  | { type: "dark"; id: number; way: Way }
  | { type: "press"; on?: State["press"] }
  | { type: "touch" };

function reduce(state: State, action: Action): State {
  const move = (id: number, from: Order["stage"], to: Order["stage"]) =>
    state.orders.map((order) =>
      order.id === id && order.stage === from ? { ...order, stage: to } : order,
    );
  const count = (id: Dish["id"], step: number) => ({
    ...state.cart,
    [id]: Math.max(0, (state.cart[id] ?? 0) + step),
  });

  switch (action.type) {
    case "touch":
      return { ...state, touched: true, press: undefined };
    case "press":
      return { ...state, press: action.on };
    case "add": {
      const dish = dishes.find((d) => d.id === action.dish)!;
      const cart = left(state, dish) > 0 ? count(dish.id, 1) : state.cart;
      return { ...state, cart, press: undefined };
    }
    case "take":
      return { ...state, cart: count(action.dish, -1) };
    case "send":
      return {
        ...state,
        cart: {},
        press: undefined,
        orders: [
          {
            id: action.id,
            table: "Mesa 4",
            items: state.cart,
            stage: "sent" as const,
            mine: true,
          },
          ...state.orders,
        ].slice(0, 8),
        lights: [...state.lights, { id: action.id, way: 1 }],
      };
    case "arrive": {
      const order = state.orders.find((o) => o.id === action.id);
      if (order?.stage !== "sent") return state;
      const cash = priceIn(order.items),
        used = usedBy(order.items);
      return {
        ...state,
        orders: move(order.id, "sent", "kitchen"),
        cash: state.cash + cash,
        stock: {
          carne: state.stock.carne - used.carne,
          batata: state.stock.batata - used.batata,
          chopp: state.stock.chopp - used.chopp,
        },
        last: { id: order.id, cash, used },
      };
    }
    case "ready":
      return {
        ...state,
        orders: move(action.id, "kitchen", "ready"),
        lights: [...state.lights, { id: action.id, way: -1 }],
      };
    case "told":
      return { ...state, orders: move(action.id, "ready", "told") };
    case "dark":
      return {
        ...state,
        lights: state.lights.filter(
          (light) => light.id !== action.id || light.way !== action.way,
        ),
      };
  }
}

const progress = {
  sent: ["Enviando", 1],
  kitchen: ["Na cozinha", 2],
  ready: ["Na cozinha", 2],
  told: ["A caminho da mesa", 3],
} as const;

function guide({ cart, orders, press, touched }: State) {
  const mine = orders.find((order) => order.mine);
  if (!touched && (press || mine?.stage === "sent" || priceIn(cart)))
    return "Exemplo: a mesa 4 está pedindo pelo celular.";
  if (priceIn(cart)) return "Agora envie o pedido.";
  switch (mine?.stage) {
    case "sent":
      return "O pedido está indo para a cozinha.";
    case "kitchen":
      return touched
        ? "Chegou. Toque em Pronto para avisar o cliente."
        : "Chegou. Agora é a sua vez: toque em +.";
    case "ready":
      return "O aviso está voltando para o celular.";
    case "told":
      return "Cliente avisado. Pedido, caixa e estoque no mesmo sistema.";
    default:
      return "Toque em + no cardápio e acompanhe o pedido.";
  }
}

export function LiveOrder() {
  const [state, dispatch] = useReducer(reduce, start);
  const scene = useRef<HTMLDivElement>(null);
  const lastId = useRef(start.orders[0].id);
  const timers = useRef(new Set<number>());
  /** Timers of the example order. Null once a person takes over. */
  const example = useRef<number[] | null>([]);

  const total = priceIn(state.cart);
  const mine = state.orders.find((order) => order.mine);
  const tickets = state.orders.filter((order) => order.stage !== "sent");
  const moving = () => Boolean(scene.current?.closest("[data-motion]"));

  function after(ms: number, run: () => void) {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
    return id;
  }

  /** A light leaves one device, crosses the W and reaches the other. */
  function relay(id: number, way: Way, done: "arrive" | "told") {
    const lit = moving();
    if (lit)
      after(300, () =>
        window.dispatchEvent(
          new CustomEvent("webpulse:pulse", { detail: way }),
        ),
      );
    after(lit ? 1360 : 0, () => dispatch({ type: done, id }));
    after(lit ? 1900 : 0, () => dispatch({ type: "dark", id, way }));
  }

  function add(dish: Dish["id"]) {
    dispatch({ type: "add", dish });
    if (!moving()) return;
    scene.current?.querySelector(`[data-dish="${dish}"] img`)?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.16) rotate(-5deg)", offset: 0.4 },
        { transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  function send() {
    const id = ++lastId.current;
    dispatch({ type: "send", id });
    relay(id, 1, "arrive");
  }

  function ready(id: number) {
    dispatch({ type: "ready", id });
    relay(id, -1, "told");
  }

  /** Tab brings the whole scene into place, not only the focused button. */
  function settle(event: FocusEvent<HTMLElement>) {
    const el = event.currentTarget;
    if (
      !el.contains(event.relatedTarget) &&
      event.target.matches(":focus-visible") &&
      getComputedStyle(el).position === "sticky"
    )
      el.previousElementSibling?.scrollIntoView();
  }

  function takeOver() {
    if (!example.current) return;
    example.current.forEach((id) => window.clearTimeout(id));
    example.current = null;
    dispatch({ type: "touch" });
  }

  // People who only scroll see one order go through, a single time.
  const playExample = useEffectEvent(() => {
    if (!example.current || example.current.length || !moving()) return;
    example.current = [
      after(200, () => dispatch({ type: "press", on: "duplo" })),
      after(620, () => add("duplo")),
      after(1150, () => dispatch({ type: "press", on: "send" })),
      after(1570, send),
    ];
  });

  // Scrolled past before the order was sent: it starts over on the way back.
  const rewindExample = useEffectEvent(() => {
    if (!example.current?.length || lastId.current > start.orders[0].id) return;
    example.current.forEach((id) => window.clearTimeout(id));
    example.current = [];
    dispatch({ type: "take", dish: "duplo" });
    dispatch({ type: "press" });
  });

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const follow = () => {
      if (el.hasAttribute("data-docked")) playExample();
      else rewindExample();
    };
    const docked = new MutationObserver(follow);
    docked.observe(el, { attributeFilter: ["data-docked"] });
    follow();
    const pending = timers.current;
    return () => {
      docked.disconnect();
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  return (
    <div className={styles.track} data-order>
      <span className={styles.ready} />
      <div
        ref={scene}
        className={styles.scene}
        data-order-scene
        onFocus={settle}
      >
        <div className={styles.head}>
          <p className="landing-label">
            Serviços <span>O desafio do Boteco Kabanas Beer</span>
          </p>
          <h2 className="landing-heading">
            Como ligar as mesas <span>à cozinha e ao caixa?</span>
          </h2>
        </div>

        <div className={styles.row}>
          <section
            className={styles.phone}
            aria-labelledby="order-site"
            onClickCapture={takeOver}
          >
            <h3 id="order-site">Sites e lojas virtuais</h3>
            <div className={styles.device}>
              <p className={styles.bar}>
                <b>Cardápio</b>
                <span className={styles.table}>Mesa 4</span>
              </p>
              <div className={styles.cover} aria-hidden>
                <b>
                  Lanchonete
                  <br />
                  WebPulse
                </b>
                <span className={styles.open}>Aberto agora</span>
                <Image src={image("duplo")} alt="" width={128} height={128} />
              </div>
              <ul className={styles.dishes}>
                {dishes.map((dish) => (
                  <MenuItem
                    key={dish.id}
                    dish={dish}
                    count={state.cart[dish.id] ?? 0}
                    left={left(state, dish)}
                    pressed={state.press === dish.id}
                    onAdd={() => add(dish.id)}
                    onTake={() => dispatch({ type: "take", dish: dish.id })}
                  />
                ))}
              </ul>
              {/* One button for the whole life of the order, so focus stays here. */}
              <button
                type="button"
                className={styles.send}
                data-state={total ? "send" : mine ? "follow" : undefined}
                aria-disabled={!total}
                onClick={() => total && send()}
              >
                {total ? (
                  <>
                    Enviar pedido <span>· {formatBRL(total)}</span>
                  </>
                ) : mine ? (
                  <>
                    <b>Pedido #{mine.id}</b> <span>{progress[mine.stage][0]}</span>
                    <i
                      aria-hidden
                      style={{ "--done": progress[mine.stage][1] } as CSSProperties}
                    />
                  </>
                ) : (
                  "Escolha um item"
                )}
                {state.press === "send" && <Tap />}
              </button>
            </div>
          </section>

          <section className={styles.core} data-order-core>
            <h3>Integrações</h3>
            {(["in", "out"] as const).map((side) => (
              <span
                key={side}
                className={styles.link}
                data-side={side}
                aria-hidden
              >
                <Wire side={side} />
                {state.lights.map(({ id, way }) => (
                  <span
                    key={`${id}:${way}`}
                    className={styles.comet}
                    data-way={way}
                    data-late={(side === "in") === (way < 0) || undefined}
                  >
                    <span>
                      <Wire side={side} />
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </section>

          <section
            className={styles.kitchen}
            aria-labelledby="order-system"
            onClickCapture={takeOver}
          >
            <h3 id="order-system">Sistemas de gestão</h3>
            <div className={styles.device}>
              <p className={styles.bar}>
                <b>Cozinha</b>
                <span className={styles.open}>ao vivo</span>
              </p>
              <ol className={styles.tickets}>
                {tickets.slice(0, 3).map((order, place) => (
                  <Ticket
                    key={order.id}
                    order={order}
                    place={place}
                    onReady={() => ready(order.id)}
                  />
                ))}
              </ol>
              <dl className={styles.totals}>
                <div>
                  <dt>Caixa de hoje</dt>
                  <dd>
                    <Cash value={state.cash} />
                    {state.last && (
                      <span key={state.last.id} className={styles.gain}>
                        + {formatBRL(state.last.cash)}
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Estoque</dt>
                  <dd className={styles.stock}>
                    {(Object.keys(goods) as Dish["good"][]).map((good) => {
                      const used = state.last?.used[good] ?? 0;
                      return (
                        <span key={good} data-low={state.stock[good] < 5 || undefined}>
                          {goods[good]}
                          {used > 0 && (
                            <i key={state.last!.id} className={styles.gain}>
                              −{used}
                            </i>
                          )}
                          <b>{state.stock[good]}</b>
                        </span>
                      );
                    })}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        <div className={styles.foot}>
          <p role="status" aria-live={state.touched ? "polite" : "off"}>
            {guide(state)}
          </p>
          <div>
            <a
              className="landing-link"
              target="_blank"
              rel="noopener noreferrer"
              href={whatsappLink(
                "Olá! Testei o pedido ao vivo no site da WebPulse e quero algo assim no meu negócio.",
              )}
            >
              Quero no meu negócio <ArrowUpRight size={17} aria-hidden />
            </a>
            <ProjectLink scene="kabanas">Ver o projeto</ProjectLink>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuItem({
  dish,
  count,
  left,
  pressed,
  onAdd,
  onTake,
}: {
  dish: Dish;
  count: number;
  left: number;
  pressed: boolean;
  onAdd: () => void;
  onTake: () => void;
}) {
  const gone = left < 1;
  return (
    // The whole row adds one; the buttons are what the keyboard uses.
    <li
      data-dish={dish.id}
      data-on={count > 0 || undefined}
      data-gone={(gone && !count) || undefined}
      onClick={(event) => {
        if (!(event.target as Element).closest("button")) onAdd();
      }}
    >
      <Image src={image(dish.id)} alt="" width={96} height={96} />
      <b>{dish.name}</b>
      <span className={styles.price}>
        {gone && !count ? "Esgotado" : formatBRL(dish.price)}
      </span>
      <span className={styles.amount}>
        <button
          type="button"
          aria-label={`Tirar um ${dish.name}`}
          onClick={(event) => {
            onTake();
            // This button is about to go away. Its neighbour takes the focus.
            if (count === 1)
              event.currentTarget.parentElement
                ?.querySelector<HTMLElement>("button:last-of-type")
                ?.focus({ preventScroll: true });
          }}
        >
          <Minus aria-hidden />
        </button>
        <span aria-hidden>{count || 1}</span>
        <button
          type="button"
          aria-disabled={gone}
          aria-label={`Adicionar ${dish.name}, ${formatBRL(dish.price)}${count ? `. ${count} no pedido` : ""}`}
          onClick={onAdd}
        >
          <Plus aria-hidden />
          {pressed && <Tap />}
        </button>
      </span>
    </li>
  );
}

function Ticket({
  order: { id, table, items, stage, mine },
  place,
  onReady,
}: {
  order: Order;
  place: number;
  onReady: () => void;
}) {
  const list = dishes.filter((dish) => items[dish.id]);
  const done = stage === "ready" || stage === "told";
  return (
    <li
      className={styles.ticket}
      style={{ "--place": place } as CSSProperties}
      data-place={place}
      data-mine={mine}
      data-done={done || undefined}
    >
      <p>
        <b>
          #{id} · {table}
        </b>
        <span>
          {stage === "told"
            ? "cliente avisado"
            : done
              ? "pronto"
              : mine && place === 0
                ? "agora"
                : "em preparo"}
        </span>
      </p>
      <div>
        <span className={styles.pictures}>
          {list.map((dish) => (
            <Image key={dish.id} src={image(dish.id)} alt="" width={96} height={96} />
          ))}
        </span>
        <span className={styles.lines}>
          {list.map((dish) => (
            <span key={dish.id}>
              {items[dish.id]}× {dish.name}
            </span>
          ))}
        </span>
        {mine && (
          <button
            type="button"
            aria-disabled={done}
            aria-label={
              done ? `Pedido ${id} pronto` : `Marcar o pedido ${id} como pronto`
            }
            onClick={() => !done && onReady()}
          >
            <Check aria-hidden /> Pronto
          </button>
        )}
      </div>
    </li>
  );
}

/** The till counts up to the new value. */
function Cash({ value }: { value: number }) {
  const box = useRef<HTMLElement>(null);
  const shown = useMotionValue(value);
  const text = useTransform(shown, (cents) => formatBRL(Math.round(cents)));
  useEffect(() => {
    const lit = box.current?.closest("[data-motion]");
    const run = animate(shown, value, {
      duration: lit ? 0.8 : 0,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => run.stop();
  }, [shown, value]);
  return <motion.b ref={box}>{text}</motion.b>;
}

/** The finger of the example order. */
function Tap() {
  return <span className={styles.tap} aria-hidden />;
}

/** The wire between a device and the W: one curve for each layout. */
const beside = "M0 100C60 100 40 0 100 0";
const above = {
  in: "M0 0C0 62 30 100 100 100",
  out: "M0 0C70 0 100 38 100 100",
};
function Wire({ side }: { side: "in" | "out" }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
      {[beside, above[side]].map((d) => (
        <g key={d}>
          <path d={d} />
          <path d={d} />
          <path d={d} />
        </g>
      ))}
    </svg>
  );
}
