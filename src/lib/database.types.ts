import type { Database } from "@/integrations/supabase/types";

type GeneratedTables = Database["public"]["Tables"];

type AddFields<
  Table extends { Row: object; Insert: object; Update: object },
  RowFields extends object,
  WriteFields extends object,
> = Omit<Table, "Row" | "Insert" | "Update"> & {
  Row: Table["Row"] & RowFields;
  Insert: Table["Insert"] & WriteFields;
  Update: Table["Update"] & Partial<WriteFields>;
};

type DepositPercentRow = { deposit_percent: number | null };
type AmountPaidRow = { amount_paid_cents: number };
type DesignSpecificationRow = { design_specification: import("@/integrations/supabase/types").Json };
type DepositPercentWrite = { deposit_percent?: number | null };
type CakeMinimums = {
  buttercream_minimum_cents: number | null;
  fondant_minimum_cents: number | null;
};
type MultipleRow = { allow_multiple: boolean };
type MultipleWrite = { allow_multiple?: boolean };
type EtransferSettingsRow = {
  etransfer_payout_email: string | null;
  etransfer_recipient_name: string | null;
};
type EtransferSettingsWrite = {
  etransfer_payout_email?: string | null | undefined;
  etransfer_recipient_name?: string | null | undefined;
};

type TestimonialRow = {
  id: string;
  image_path: string;
  alt_text: string;
  customer_label: string;
  visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type TestimonialTable = {
  Row: TestimonialRow;
  Insert: Omit<TestimonialRow, "id" | "created_at" | "updated_at"> & {
    id?: string;
    created_at?: string;
    updated_at?: string;
  };
  Update: Partial<Omit<TestimonialRow, "id" | "created_at" | "updated_at">> & {
    updated_at?: string;
  };
  Relationships: [];
};

/** App-owned overlay for additive columns not yet present in Lovable's generated file. */
export type AppDatabase = Omit<Database, "public"> & {
  public: Omit<Database["public"], "Tables" | "Functions"> & {
    Functions: Omit<Database["public"]["Functions"], "record_order_payment" | "refund_order_payment"> & {
      refund_order_payment: {
        Args: { _order_id: string; _provider_reference: string; _idempotency_key: string };
        Returns: { payment_status: string; amount_paid_cents: number; balance_cents: number }[];
      };
      record_order_payment: {
        Args: {
          _order_id: string;
          _amount_cents: number;
          _provider: string;
          _idempotency_key: string;
          _provider_reference?: string | null;
          _metadata?: import("@/integrations/supabase/types").Json;
        };
        Returns: { payment_status: string; amount_paid_cents: number; balance_cents: number }[];
      };
    };
    Tables: Omit<
      GeneratedTables,
      "products" | "product_option_groups" | "orders" | "order_items" | "testimonials" | "order_payments" | "settings"
    > & {
      settings: AddFields<
        GeneratedTables["settings"],
        EtransferSettingsRow,
        EtransferSettingsWrite
      >;
      products: AddFields<
        GeneratedTables["products"],
        DepositPercentRow & CakeMinimums,
        DepositPercentWrite & Partial<CakeMinimums>
      >;
      product_option_groups: AddFields<
        GeneratedTables["product_option_groups"],
        MultipleRow,
        MultipleWrite
      >;
      orders: AddFields<GeneratedTables["orders"], DepositPercentRow & AmountPaidRow, DepositPercentWrite & { amount_paid_cents?: number }>;
      order_payments: {
        Row: { id: string; order_id: string; amount_cents: number; provider: string; payment_status: string; provider_reference: string | null; idempotency_key: string; stripe_session_id: string | null; metadata: import("@/integrations/supabase/types").Json; created_at: string; paid_at: string | null };
        Insert: { id?: string; order_id: string; amount_cents: number; provider: string; payment_status?: string; provider_reference?: string | null; idempotency_key: string; stripe_session_id?: string | null; metadata?: import("@/integrations/supabase/types").Json; created_at?: string; paid_at?: string | null };
        Update: Partial<{ amount_cents: number; provider: string; payment_status: string; provider_reference: string | null; idempotency_key: string; stripe_session_id: string | null; metadata: import("@/integrations/supabase/types").Json; paid_at: string | null }>;
        Relationships: [];
      };
      order_items: AddFields<
        GeneratedTables["order_items"],
        DepositPercentRow & DesignSpecificationRow,
        DepositPercentWrite & { design_specification?: import("@/integrations/supabase/types").Json }
      >;
      testimonials: TestimonialTable;
    };
  };
};
