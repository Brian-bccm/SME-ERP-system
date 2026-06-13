create schema if not exists private;

create type public.user_role as enum ('Admin', 'Manager', 'Staff');
create type public.payment_method as enum ('Cash', 'Credit/Debit Card', 'Bank Transfer', 'TNG eWallet', 'DuitNow QR', 'GrabPay', 'Other');
create type public.payment_status as enum ('Pending', 'Paid', 'Failed', 'Refunded', 'Cancelled');
create type public.sale_status as enum ('Draft', 'Completed', 'Cancelled', 'Refunded');
create type public.stock_movement_type as enum ('In', 'Out', 'Adjustment');
create type public.leave_status as enum ('Pending', 'Approved', 'Rejected');
create type public.payroll_status as enum ('Draft', 'Approved', 'Paid');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role public.user_role not null default 'Staff',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  phone text,
  email text,
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers(id) on delete set null,
  sku text not null unique,
  name text not null,
  category text,
  cost_price numeric(12,2) not null default 0 check (cost_price >= 0),
  sale_price numeric(12,2) not null default 0 check (sale_price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 0 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  sale_date date not null default current_date,
  subtotal numeric(12,2) not null default 0,
  item_discount numeric(12,2) not null default 0,
  order_discount numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null default 0,
  sale_status public.sale_status not null default 'Draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  method public.payment_method not null,
  status public.payment_status not null default 'Pending',
  amount numeric(12,2) not null check (amount >= 0),
  reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  movement_type public.stock_movement_type not null,
  quantity integer not null check (quantity > 0),
  reason text not null,
  reference_table text,
  reference_id uuid,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  job_title text,
  employment_type text not null default 'Full-time',
  base_salary numeric(12,2) not null default 0,
  hourly_rate numeric(12,2) not null default 0,
  hire_date date not null default current_date,
  status text not null default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  work_date date not null,
  clock_in time,
  clock_out time,
  hours_worked numeric(8,2) not null default 0,
  status text not null default 'Present',
  created_at timestamptz not null default now(),
  unique (employee_id, work_date)
);

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  leave_type text not null,
  start_date date not null,
  end_date date not null,
  days numeric(5,2) not null check (days > 0),
  status public.leave_status not null default 'Pending',
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payroll (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  base_pay numeric(12,2) not null default 0,
  overtime_pay numeric(12,2) not null default 0,
  additions numeric(12,2) not null default 0,
  deductions numeric(12,2) not null default 0,
  gross_pay numeric(12,2) not null default 0,
  net_pay numeric(12,2) not null default 0,
  status public.payroll_status not null default 'Draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  table_name text not null,
  row_id uuid,
  old_row jsonb,
  new_row jsonb,
  created_at timestamptz not null default now()
);

create table public.business_settings (
  id boolean primary key default true check (id),
  business_name text not null,
  registration_number text,
  phone text,
  email text,
  address text,
  currency text not null default 'MYR',
  timezone text not null default 'Asia/Kuala_Lumpur',
  tax_rate numeric(6,4) not null default 0,
  receipt_footer text,
  updated_at timestamptz not null default now()
);

insert into public.business_settings (id, business_name, registration_number, phone, email, address, tax_rate, receipt_footer)
values (true, 'Project 2 SME Trading', '202606130001', '+60 3-2202 2202', 'accounts@sme-lite.local', 'Kuala Lumpur, Malaysia', 0.06, 'Thank you for your business.')
on conflict (id) do nothing;

create index products_supplier_id_idx on public.products(supplier_id);
create index products_low_stock_idx on public.products(stock_quantity, low_stock_threshold);
create index sales_customer_id_idx on public.sales(customer_id);
create index sales_created_by_idx on public.sales(created_by);
create index sales_sale_date_idx on public.sales(sale_date);
create index sale_items_sale_id_idx on public.sale_items(sale_id);
create index sale_items_product_id_idx on public.sale_items(product_id);
create index payments_sale_id_idx on public.payments(sale_id);
create index stock_movements_product_id_idx on public.stock_movements(product_id);
create index stock_movements_created_by_idx on public.stock_movements(created_by);
create index employees_profile_id_idx on public.employees(profile_id);
create index attendance_employee_date_idx on public.attendance(employee_id, work_date);
create index leave_employee_status_idx on public.leave_requests(employee_id, status);
create index leave_requests_approved_by_idx on public.leave_requests(approved_by);
create index payroll_employee_period_idx on public.payroll(employee_id, period_start, period_end);
create index audit_logs_created_at_idx on public.audit_logs(created_at desc);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.current_user_role()
returns public.user_role
language sql
security definer
set search_path = ''
stable
as $$
  select role from public.profiles where id = auth.uid() and is_active = true
$$;

create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select coalesce(private.current_user_role() = 'Admin', false)
$$;

create or replace function private.is_manager_or_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select coalesce(private.current_user_role() in ('Admin', 'Manager'), false)
$$;

create or replace function private.current_employee_id()
returns uuid
language sql
security definer
set search_path = ''
stable
as $$
  select id from public.employees where profile_id = auth.uid() limit 1
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_role public.user_role;
begin
  if not exists (select 1 from public.profiles) then
    next_role := 'Admin';
  else
    next_role := 'Staff';
  end if;

  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email, 'New user'),
    next_role,
    true
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_id uuid;
begin
  if tg_table_name = 'business_settings' then
    target_id := null;
  else
    target_id := case when tg_op = 'DELETE' then old.id else new.id end;
  end if;
  insert into public.audit_logs (actor_id, action, table_name, row_id, old_row, new_row)
  values (auth.uid(), lower(tg_op), tg_table_name, target_id, to_jsonb(old), to_jsonb(new));
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger suppliers_updated_at before update on public.suppliers for each row execute function private.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function private.set_updated_at();
create trigger customers_updated_at before update on public.customers for each row execute function private.set_updated_at();
create trigger sales_updated_at before update on public.sales for each row execute function private.set_updated_at();
create trigger employees_updated_at before update on public.employees for each row execute function private.set_updated_at();
create trigger leave_requests_updated_at before update on public.leave_requests for each row execute function private.set_updated_at();
create trigger payroll_updated_at before update on public.payroll for each row execute function private.set_updated_at();

create trigger audit_suppliers after insert or update or delete on public.suppliers for each row execute function private.audit_row_change();
create trigger audit_products after insert or update or delete on public.products for each row execute function private.audit_row_change();
create trigger audit_customers after insert or update or delete on public.customers for each row execute function private.audit_row_change();
create trigger audit_sales after insert or update or delete on public.sales for each row execute function private.audit_row_change();
create trigger audit_payments after insert or update or delete on public.payments for each row execute function private.audit_row_change();
create trigger audit_stock_movements after insert or update or delete on public.stock_movements for each row execute function private.audit_row_change();
create trigger audit_employees after insert or update or delete on public.employees for each row execute function private.audit_row_change();
create trigger audit_leave_requests after insert or update or delete on public.leave_requests for each row execute function private.audit_row_change();
create trigger audit_payroll after insert or update or delete on public.payroll for each row execute function private.audit_row_change();
create trigger audit_business_settings after update on public.business_settings for each row execute function private.audit_row_change();

alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.payments enable row level security;
alter table public.stock_movements enable row level security;
alter table public.employees enable row level security;
alter table public.attendance enable row level security;
alter table public.leave_requests enable row level security;
alter table public.payroll enable row level security;
alter table public.audit_logs enable row level security;
alter table public.business_settings enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on schema private from public;
revoke all on schema private from authenticated;
revoke all on all functions in schema private from public;
revoke all on all functions in schema private from authenticated;

create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or private.is_admin());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy business_settings_select on public.business_settings for select to authenticated using (true);
create policy business_settings_update on public.business_settings for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy suppliers_select on public.suppliers for select to authenticated using (private.is_manager_or_admin());
create policy suppliers_write on public.suppliers for all to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy products_select on public.products for select to authenticated
  using (is_active = true or private.is_manager_or_admin());
create policy products_write on public.products for all to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy customers_select on public.customers for select to authenticated using (true);
create policy customers_insert on public.customers for insert to authenticated with check ((select auth.uid()) is not null);
create policy customers_update on public.customers for update to authenticated
  using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy customers_delete_manager on public.customers for delete to authenticated
  using (private.is_manager_or_admin());

create policy sales_select on public.sales for select to authenticated using (true);
create policy sales_insert on public.sales for insert to authenticated with check (auth.uid() is not null);
create policy sales_update_manager on public.sales for update to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy sale_items_select on public.sale_items for select to authenticated
  using (exists (select 1 from public.sales where sales.id = sale_items.sale_id));
create policy sale_items_insert on public.sale_items for insert to authenticated with check (auth.uid() is not null);

create policy payments_select on public.payments for select to authenticated
  using (exists (select 1 from public.sales where sales.id = payments.sale_id));
create policy payments_insert on public.payments for insert to authenticated with check ((select auth.uid()) is not null);
create policy payments_update_manager on public.payments for update to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy stock_movements_select on public.stock_movements for select to authenticated using (private.is_manager_or_admin());
create policy stock_movements_insert on public.stock_movements for insert to authenticated
  with check (private.is_manager_or_admin());

create policy employees_select on public.employees for select to authenticated
  using (private.is_manager_or_admin() or profile_id = auth.uid());
create policy employees_write on public.employees for all to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy attendance_select on public.attendance for select to authenticated
  using (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy attendance_insert on public.attendance for insert to authenticated
  with check (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy attendance_update on public.attendance for update to authenticated
  using (private.is_manager_or_admin() or employee_id = private.current_employee_id())
  with check (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy attendance_delete_manager on public.attendance for delete to authenticated
  using (private.is_manager_or_admin());

create policy leave_select on public.leave_requests for select to authenticated
  using (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy leave_insert on public.leave_requests for insert to authenticated
  with check (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy leave_update_manager on public.leave_requests for update to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy payroll_select on public.payroll for select to authenticated
  using (private.is_manager_or_admin() or employee_id = private.current_employee_id());
create policy payroll_write on public.payroll for all to authenticated
  using (private.is_manager_or_admin()) with check (private.is_manager_or_admin());

create policy audit_logs_select on public.audit_logs for select to authenticated using (private.is_admin());
create policy audit_logs_insert on public.audit_logs for insert to authenticated with check (private.is_admin());

create or replace function private.record_stock_movement(
  p_product_id uuid,
  p_movement_type public.stock_movement_type,
  p_quantity integer,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_quantity integer;
  movement_id uuid;
begin
  if not private.is_manager_or_admin() then
    raise exception 'Only Admin or Manager can record manual stock movements';
  end if;

  if p_movement_type = 'In' then
    update public.products set stock_quantity = stock_quantity + p_quantity where id = p_product_id returning stock_quantity into new_quantity;
  elsif p_movement_type = 'Out' then
    update public.products set stock_quantity = stock_quantity - p_quantity where id = p_product_id and stock_quantity >= p_quantity returning stock_quantity into new_quantity;
  else
    update public.products set stock_quantity = p_quantity where id = p_product_id returning stock_quantity into new_quantity;
  end if;

  if new_quantity is null or new_quantity < 0 then
    raise exception 'Stock cannot be negative';
  end if;

  insert into public.stock_movements (product_id, movement_type, quantity, reason, created_by)
  values (p_product_id, p_movement_type, p_quantity, p_reason, auth.uid())
  returning id into movement_id;

  return movement_id;
end;
$$;

create or replace function public.record_stock_movement(
  p_product_id uuid,
  p_movement_type public.stock_movement_type,
  p_quantity integer,
  p_reason text
)
returns uuid
language sql
set search_path = ''
as $$
  select private.record_stock_movement(p_product_id, p_movement_type, p_quantity, p_reason)
$$;

create or replace function private.create_sale_with_items(
  p_customer_id uuid,
  p_items jsonb,
  p_payment_method public.payment_method,
  p_payment_status public.payment_status default 'Paid',
  p_order_discount numeric default 0,
  p_payment_reference text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  sale_id uuid;
  invoice_no text;
  item jsonb;
  product_row public.products%rowtype;
  line_quantity integer;
  line_unit numeric;
  line_discount numeric;
  line_total numeric;
  v_subtotal numeric := 0;
  v_item_discount numeric := 0;
  v_tax_rate numeric;
  v_tax_amount numeric;
  v_total_amount numeric;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  invoice_no := 'INV-' || to_char(now(), 'YYYYMMDDHH24MISSMS');

  insert into public.sales (invoice_number, customer_id, created_by, sale_status)
  values (invoice_no, p_customer_id, auth.uid(), 'Draft')
  returning id into sale_id;

  for item in select * from jsonb_array_elements(p_items)
  loop
    select * into product_row from public.products where id = (item ->> 'product_id')::uuid for update;
    if product_row.id is null then
      raise exception 'Product not found';
    end if;

    line_quantity := (item ->> 'quantity')::integer;
    line_unit := coalesce((item ->> 'unit_price')::numeric, product_row.sale_price);
    line_discount := coalesce((item ->> 'discount')::numeric, 0);
    line_total := (line_quantity * line_unit) - line_discount;

    if product_row.stock_quantity < line_quantity then
      raise exception 'Insufficient stock for %', product_row.name;
    end if;

    update public.products
      set stock_quantity = stock_quantity - line_quantity
      where id = product_row.id;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, discount, line_total)
    values (sale_id, product_row.id, line_quantity, line_unit, line_discount, line_total);

    insert into public.stock_movements (product_id, movement_type, quantity, reason, reference_table, reference_id, created_by)
    values (product_row.id, 'Out', line_quantity, 'Sale ' || invoice_no, 'sales', sale_id, auth.uid());

    v_subtotal := v_subtotal + (line_quantity * line_unit);
    v_item_discount := v_item_discount + line_discount;
  end loop;

  select tax_rate into v_tax_rate from public.business_settings where id = true;
  v_tax_amount := round(greatest(v_subtotal - v_item_discount - coalesce(p_order_discount, 0), 0) * coalesce(v_tax_rate, 0), 2);
  v_total_amount := round(greatest(v_subtotal - v_item_discount - coalesce(p_order_discount, 0), 0) + v_tax_amount, 2);

  update public.sales
    set subtotal = v_subtotal,
        item_discount = v_item_discount,
        order_discount = coalesce(p_order_discount, 0),
        tax = v_tax_amount,
        total_amount = v_total_amount,
        sale_status = 'Completed'
    where id = sale_id;

  insert into public.payments (sale_id, method, status, amount, reference, paid_at)
  values (sale_id, p_payment_method, p_payment_status, v_total_amount, p_payment_reference, case when p_payment_status = 'Paid' then now() else null end);

  return sale_id;
end;
$$;

create or replace function public.create_sale_with_items(
  p_customer_id uuid,
  p_items jsonb,
  p_payment_method public.payment_method,
  p_payment_status public.payment_status default 'Paid',
  p_order_discount numeric default 0,
  p_payment_reference text default null
)
returns uuid
language sql
set search_path = ''
as $$
  select private.create_sale_with_items(p_customer_id, p_items, p_payment_method, p_payment_status, p_order_discount, p_payment_reference)
$$;

create or replace function public.approve_leave_request(p_leave_request_id uuid, p_status public.leave_status)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_manager_or_admin() then
    raise exception 'Only Admin or Manager can approve leave';
  end if;

  update public.leave_requests
    set status = p_status,
        approved_by = auth.uid()
    where id = p_leave_request_id;
end;
$$;

create or replace function public.calculate_payroll(
  p_employee_id uuid,
  p_period_start date,
  p_period_end date,
  p_overtime_hours numeric default 0,
  p_overtime_rate numeric default 0,
  p_additions numeric default 0,
  p_deductions numeric default 0
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  employee public.employees%rowtype;
  payroll_id uuid;
  overtime_pay numeric;
  gross_pay numeric;
  net_pay numeric;
begin
  if not private.is_manager_or_admin() then
    raise exception 'Only Admin or Manager can calculate payroll';
  end if;

  select * into employee from public.employees where id = p_employee_id;
  overtime_pay := round(coalesce(p_overtime_hours, 0) * coalesce(p_overtime_rate, employee.hourly_rate), 2);
  gross_pay := round(employee.base_salary + overtime_pay + coalesce(p_additions, 0), 2);
  net_pay := round(gross_pay - coalesce(p_deductions, 0), 2);

  insert into public.payroll (
    employee_id, period_start, period_end, base_pay, overtime_pay, additions, deductions, gross_pay, net_pay, status
  )
  values (
    p_employee_id, p_period_start, p_period_end, employee.base_salary, overtime_pay, p_additions, p_deductions, gross_pay, net_pay, 'Draft'
  )
  returning id into payroll_id;

  return payroll_id;
end;
$$;

grant execute on function public.record_stock_movement(uuid, public.stock_movement_type, integer, text) to authenticated;
grant execute on function public.create_sale_with_items(uuid, jsonb, public.payment_method, public.payment_status, numeric, text) to authenticated;
grant execute on function public.approve_leave_request(uuid, public.leave_status) to authenticated;
grant execute on function public.calculate_payroll(uuid, date, date, numeric, numeric, numeric, numeric) to authenticated;
grant usage on schema private to authenticated;
grant execute on function private.record_stock_movement(uuid, public.stock_movement_type, integer, text) to authenticated;
grant execute on function private.create_sale_with_items(uuid, jsonb, public.payment_method, public.payment_status, numeric, text) to authenticated;
grant execute on function private.current_user_role() to authenticated;
grant execute on function private.is_manager_or_admin() to authenticated;
revoke execute on function public.record_stock_movement(uuid, public.stock_movement_type, integer, text) from public, anon;
revoke execute on function public.create_sale_with_items(uuid, jsonb, public.payment_method, public.payment_status, numeric, text) from public, anon;
revoke execute on function public.approve_leave_request(uuid, public.leave_status) from public, anon;
revoke execute on function public.calculate_payroll(uuid, date, date, numeric, numeric, numeric, numeric) from public, anon;
