import { createClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type { Employee, EquipoTask, SalaryPayment, VacationRequest } from "@/lib/types";
import EquipoView from "./EquipoView";

export default async function EquipoPage() {
  const supabase = await createClient();

  const [
    { data: employees },
    { data: tasks },
    { data: vacationRequests },
    { data: salaryPayments },
  ] = await Promise.all([
    fetchAllRows<Employee>((from, to) =>
      supabase.from("employees").select("*").order("name", { ascending: true }).range(from, to)
    ),
    fetchAllRows<EquipoTask>((from, to) =>
      supabase
        .from("tasks")
        .select("*")
        .order("due_date", { ascending: true, nullsFirst: false })
        .range(from, to)
    ),
    fetchAllRows<VacationRequest>((from, to) =>
      supabase
        .from("vacation_requests")
        .select("*")
        .order("start_date", { ascending: false })
        .range(from, to)
    ),
    fetchAllRows<SalaryPayment>((from, to) =>
      supabase
        .from("salary_payments")
        .select("*")
        .order("payment_date", { ascending: false })
        .range(from, to)
    ),
  ]);

  return (
    <div className="font-inter space-y-6">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-mh-ink">
          Equipo
        </h1>
        <p className="mt-1 text-sm font-medium text-mh-ink-muted">
          Tareas, vacaciones y sueldos del equipo.
        </p>
      </div>
      <EquipoView
        employees={employees ?? []}
        tasks={tasks ?? []}
        vacationRequests={vacationRequests ?? []}
        salaryPayments={salaryPayments ?? []}
      />
    </div>
  );
}
