-- Wendy's Bakehouse — database structure (roles, tables, RLS policies, functions, triggers)
-- Target: a fresh Supabase project. Run this FIRST in the SQL editor.
-- Generated from the live Lovable Cloud database.

--
-- PostgreSQL database dump
--

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

--
-- Name: app_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.app_role AS ENUM (
    'admin',
    'staff'
);

--
-- Name: delivery_mode; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.delivery_mode AS ENUM (
    'pickup_only',
    'fixed_zones',
    'distance'
);

--
-- Name: payment_rule; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_rule AS ENUM (
    'full',
    'deposit'
);

--
-- Name: pricing_mode; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.pricing_mode AS ENUM (
    'fixed',
    'deposit',
    'quote'
);

--
-- Name: create_order(jsonb, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.create_order(_order jsonb, _items jsonb) RETURNS TABLE(id uuid, reference text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  new_id uuid;
  new_ref text;
BEGIN
  INSERT INTO public.orders (
    reference, customer_name, email, phone, pickup_date, pickup_window,
    fulfilment, delivery_area, occasion, notes, allergies, heard_from,
    subtotal_cents, due_now_cents, has_quote_items, status,
    checkout_method, payer_name, transfer_reference, transfer_date,
    payment_provider, payment_status,
    delivery_fee_cents, total_cents, balance_cents, delivery_postal_code, delivery_snapshot,
    deposit_percent
  )
  SELECT
    o.reference, o.customer_name, o.email, o.phone, o.pickup_date, o.pickup_window,
    o.fulfilment, o.delivery_area, o.occasion, o.notes, o.allergies, o.heard_from,
    o.subtotal_cents, o.due_now_cents, o.has_quote_items, o.status,
    o.checkout_method, o.payer_name, o.transfer_reference, o.transfer_date,
    o.payment_provider, o.payment_status,
    coalesce(o.delivery_fee_cents, 0), coalesce(o.total_cents, 0), coalesce(o.balance_cents, 0),
    o.delivery_postal_code, coalesce(o.delivery_snapshot, '{}'::jsonb), o.deposit_percent
  FROM jsonb_to_record(_order) AS o(
    reference text, customer_name text, email text, phone text,
    pickup_date date, pickup_window text, fulfilment text, delivery_area text,
    occasion text, notes text, allergies text, heard_from text,
    subtotal_cents integer, due_now_cents integer, has_quote_items boolean,
    status text, checkout_method text, payer_name text, transfer_reference text,
    transfer_date date, payment_provider text, payment_status text,
    delivery_fee_cents integer, total_cents integer, balance_cents integer,
    delivery_postal_code text, delivery_snapshot jsonb, deposit_percent integer
  )
  RETURNING public.orders.id, public.orders.reference INTO new_id, new_ref;

  INSERT INTO public.order_items (
    order_id, product_id, product_slug, name, quantity,
    unit_price_cents, deposit_cents, pricing_mode, options, notes,
    options_snapshot, base_price_cents, options_total_cents,
    line_total_cents, line_due_now_cents, payment_rule, pack_size, deposit_percent
  )
  SELECT
    new_id, i.product_id, i.product_slug, i.name, i.quantity,
    i.unit_price_cents, i.deposit_cents, i.pricing_mode::pricing_mode,
    coalesce(i.options, '{}'::jsonb), i.notes,
    coalesce(i.options_snapshot, '[]'::jsonb), coalesce(i.base_price_cents, 0),
    coalesce(i.options_total_cents, 0), coalesce(i.line_total_cents, 0),
    coalesce(i.line_due_now_cents, 0), coalesce(i.payment_rule, 'full')::payment_rule,
    i.pack_size, i.deposit_percent
  FROM jsonb_to_recordset(_items) AS i(
    product_id uuid, product_slug text, name text, quantity integer,
    unit_price_cents integer, deposit_cents integer, pricing_mode text,
    options jsonb, notes text, options_snapshot jsonb,
    base_price_cents integer, options_total_cents integer,
    line_total_cents integer, line_due_now_cents integer,
    payment_rule text, pack_size integer, deposit_percent integer
  );

  RETURN QUERY SELECT new_id, new_ref;
END;
$$;

--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (SELECT 1 FROM public.us