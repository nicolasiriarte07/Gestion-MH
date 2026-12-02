-- Módulo EQUIPO: registro de empleados + 3 pestañas que lo usan
-- (Tareas en kanban, Vacaciones con solicitudes, Sueldos con sueldo de
-- referencia + historial de pagos). Dominio nuevo, no toca tablas
-- existentes.

create table employees (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  role          text,
  start_date    date,
  base_salary   numeric(12,2) not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table tasks (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  assignee_id   uuid references employees(id) on delete set null,
  status        text not null default 'por_hacer'
                  check (status in ('por_hacer', 'en_progreso', 'hecho')),
  due_date      date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table vacation_requests (
  id            uuid primary key default gen_random_uuid(),
  employee_id   uuid not null references employees(id) on delete cascade,
  start_date    date not null,
  end_date      date not null,
  status        text not null default 'pendiente'
                  check (status in ('pendiente', 'aprobada', 'rechazada')),
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Historial de pagos de sueldo (análogo a supplier_ledger_entries):
-- cada fila es un pago efectivamente registrado, no un monto adeudado.
create table salary_payments (
  id            uuid primary key default gen_random_uuid(),
  employee_id   uuid not null references employees(id) on delete cascade,
  payment_date  date not null,
  amount        numeric(12,2) not null,
  period        text,
  notes         text,
  created_at    timestamptz not null default now()
);

create index tasks_assignee_id_idx on tasks(assignee_id);
create index vacation_requests_employee_id_idx on vacation_requests(employee_id);
create index salary_payments_employee_id_idx on salary_payments(employee_id);

create or replace trigger employees_set_updated_at
  before update on employees
  for each row execute function set_updated_at();

create or replace trigger tasks_set_updated_at
  before update on tasks
  for each row execute function set_updated_at();

create or replace trigger vacation_requests_set_updated_at
  before update on vacation_requests
  for each row execute function set_updated_at();

alter table employees enable row level security;
alter table tasks enable row level security;
alter table vacation_requests enable row level security;
alter table salary_payments enable row level security;

create policy "authenticated_full_access" on employees
  for all to authenticated using (true) with check (true);
create policy "authenticated_full_access" on tasks
  for all to authenticated using (true) with check (true);
create policy "authenticated_full_access" on vacation_requests
  for all to authenticated using (true) with check (true);
create policy "authenticated_full_access" on salary_payments
  for all to authenticated using (true) with check (true);
