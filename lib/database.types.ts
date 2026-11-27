export type SubscriptionStatus =
  | "pending"
  | "active"
  | "past_due"
  | "canceled";

export type PlanInterval = "month" | "year";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  /**
   * Link do sistema liberado após o pagamento. NÃO é público (migração 004):
   * só existe quando lido pelo servidor com service role, no painel.
   */
  access_url?: string | null;
  access_notes: string | null;
  active: boolean;
  created_at: string;
};

export type Plan = {
  id: string;
  product_id: string;
  name: string;
  price_cents: number;
  currency: string;
  interval: PlanInterval;
  mp_preapproval_plan_id: string | null;
  active: boolean;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  company: string | null;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  mp_preapproval_id: string | null;
  mp_payment_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectQuoteStatus =
  | "draft"
  | "awaiting_payment"
  | "paid"
  | "in_progress"
  | "done"
  | "refunded"
  | "canceled";

export type MonthlyStatus = "pending" | "active" | "paused" | "canceled";

export type ProjectQuote = {
  id: string;
  user_id: string | null;
  diagnosis: Record<string, unknown> | null;
  answers: Record<string, unknown>;
  project_type: "landing" | "system";
  setup_cents: number;
  monthly_cents: number;
  status: ProjectQuoteStatus;
  contact_name: string | null;
  contact_email: string | null;
  contact_whatsapp: string | null;
  mp_payment_id: string | null;
  mp_preapproval_id: string | null;
  /** Taxa de criação (landing) confirmada pelo Mercado Pago. */
  setup_paid_at?: string | null;
  /** Mensalidade (assinatura recorrente) do orçamento. */
  monthly_status?: MonthlyStatus;
  created_at: string;
  updated_at: string;
};

export type ProductWithPlans = Product & {
  plans: Plan[];
};

export type SubscriptionWithDetails = Subscription & {
  plan: Plan & {
    product: Product;
  };
};

export type Database = {
  public: {
    Tables: {
      products: {
        Row: Product;
        Insert: Partial<Product> &
          Pick<Product, "slug" | "name">;
        Update: Partial<Product>;
      };
      plans: {
        Row: Plan;
        Insert: Partial<Plan> &
          Pick<Plan, "product_id" | "name" | "price_cents" | "interval">;
        Update: Partial<Plan>;
      };
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & Pick<Profile, "id">;
        Update: Partial<Profile>;
      };
      subscriptions: {
        Row: Subscription;
        Insert: Partial<Subscription> &
          Pick<Subscription, "user_id" | "plan_id">;
        Update: Partial<Subscription>;
      };
      project_quotes: {
        Row: ProjectQuote;
        Insert: Partial<ProjectQuote> &
          Pick<ProjectQuote, "project_type" | "answers">;
        Update: Partial<ProjectQuote>;
      };
    };
  };
};
