-- هذا الملف نقطة بداية للمخطط. راجعه ونفّذه في Supabase SQL Editor بعد تخصيص الصلاحيات.
-- لا تضع service_role key في الواجهة الأمامية مطلقاً.

create extension if not exists pgcrypto;

create type public.user_role as enum ('manager','accountant','employee');
create type public.student_status as enum ('active','suspended','archived');
create type public.payment_method as enum ('cash','cheque','card');
create type public.employee_type as enum ('teacher','admin');

create table if not exists public.app_users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  role public.user_role not null default 'employee',
  can_access boolean not null default true,
  permissions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.annual_fees (
  id bigint generated always as identity primary key,
  academic_year text not null,
  grade_name text not null,
  fee_amount numeric(12,2) not null check (fee_amount >= 0),
  unique (academic_year, grade_name)
);

create table if not exists public.students (
  id bigint generated always as identity primary key,
  registration_no text unique,
  full_name text not null,
  father_name text,
  grandfather_name text,
  surname text,
  mother_name text,
  national_id text,
  gender text,
  birth_date date,
  phone text,
  address text,
  nationality text,
  academic_year text not null,
  grade_name text not null,
  section text,
  annual_fee numeric(12,2) not null default 0,
  total_discounts numeric(12,2) not null default 0,
  status public.student_status not null default 'active',
  created_at timestamptz not null default now()
);
create index if not exists students_name_idx on public.students using gin (to_tsvector('simple', coalesce(full_name,'')));
create index if not exists students_national_id_idx on public.students(national_id);

create table if not exists public.student_payments (
  id bigint generated always as identity primary key,
  receipt_no text unique not null,
  student_id bigint not null references public.students(id),
  payment_date date not null default (now() at time zone 'Africa/Tripoli')::date,
  amount_paid numeric(12,2) not null default 0 check (amount_paid >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  payment_method public.payment_method not null,
  bank_name text, branch_name text, cheque_type text, cheque_number text,
  cheque_value numeric(12,2), cheque_status text, deposit_number text,
  notes text,
  received_by uuid references public.app_users(id),
  created_at timestamptz not null default now()
);
create index if not exists student_payments_student_idx on public.student_payments(student_id,payment_date);

create table if not exists public.uniform_items (
  id bigint generated always as identity primary key,
  item_name text not null unique,
  unit_price numeric(12,2) not null default 0
);
create table if not exists public.uniform_transactions (
  id bigint generated always as identity primary key,
  student_id bigint references public.students(id),
  item_id bigint references public.uniform_items(id),
  quantity integer not null check(quantity > 0),
  unit_price numeric(12,2) not null default 0,
  is_exempt boolean not null default false,
  transaction_type text not null check(transaction_type in ('issue','distribution','return')),
  transaction_date date not null default (now() at time zone 'Africa/Tripoli')::date,
  created_by uuid references public.app_users(id)
);

create table if not exists public.employees (
  id bigint generated always as identity primary key,
  full_name text not null,
  emp_type public.employee_type not null,
  job_title text,
  job_grade text,
  specialization text,
  main_lesson_rate numeric(12,2) not null default 0,
  sub_lesson_rate numeric(12,2) not null default 0,
  base_salary numeric(12,2) not null default 0,
  phone text,
  is_active boolean not null default true,
  can_access_system boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.employee_advances (
  id bigint generated always as identity primary key,
  employee_id bigint not null references public.employees(id),
  academic_year text not null,
  amount numeric(12,2) not null check(amount > 0),
  advance_date date not null,
  is_deducted boolean not null default false,
  created_by uuid references public.app_users(id)
);

create table if not exists public.payroll (
  id bigint generated always as identity primary key,
  employee_id bigint not null references public.employees(id),
  month_year date not null,
  main_lessons_count integer not null default 0,
  sub_lessons_count integer not null default 0,
  absence_days numeric(6,2) not null default 0,
  absence_deduction numeric(12,2) not null default 0,
  bonuses numeric(12,2) not null default 0,
  advances_deducted numeric(12,2) not null default 0,
  gross_salary numeric(12,2) not null default 0,
  net_salary numeric(12,2) not null default 0,
  paid_by text,
  payment_status text not null default 'draft' check(payment_status in ('draft','approved','paid')),
  created_by uuid references public.app_users(id),
  created_at timestamptz not null default now(),
  unique(employee_id,month_year)
);

create table if not exists public.treasury_transactions (
  id bigint generated always as identity primary key,
  transaction_type text not null check(transaction_type in ('income','expense','transfer','opening_balance')),
  category text,
  amount numeric(12,2) not null check(amount > 0),
  payment_method public.payment_method not null,
  from_method public.payment_method,
  to_method public.payment_method,
  invoice_number text,
  supplier_name text,
  transaction_date date not null default (now() at time zone 'Africa/Tripoli')::date,
  notes text,
  academic_year text,
  related_payment_id bigint references public.student_payments(id),
  created_by uuid references public.app_users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.recipients (
  id bigint generated always as identity primary key,
  full_name text not null,
  phone text,
  is_active boolean not null default true
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.app_users(id),
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

-- فعّل RLS؛ لا تستخدم سياسة عامة تسمح للجميع بالقراءة والكتابة.
alter table public.app_users enable row level security;
alter table public.annual_fees enable row level security;
alter table public.students enable row level security;
alter table public.student_payments enable row level security;
alter table public.uniform_items enable row level security;
alter table public.uniform_transactions enable row level security;
alter table public.employees enable row level security;
alter table public.employee_advances enable row level security;
alter table public.payroll enable row level security;
alter table public.treasury_transactions enable row level security;
alter table public.recipients enable row level security;
alter table public.audit_log enable row level security;

-- سياسات الوصول التفصيلية تُضاف بعد إنشاء حساب المدير وتحديد مصفوفة الصلاحيات.
-- لا تفتح الجداول للعموم. لا تُدخل مفاتيح service_role في كود المتصفح.
