"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TaskStatus, VacationStatus } from "@/lib/types";

export type EmployeeInput = {
  name: string;
  role: string | null;
  start_date: string | null;
  base_salary: number;
  is_active: boolean;
};

export async function createEmployee(input: EmployeeInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("employees")
    .insert(input)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function updateEmployee(id: string, patch: Partial<EmployeeInput>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("employees")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function deleteEmployee(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("employees").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data: true };
}

export type TaskInput = {
  title: string;
  description: string | null;
  assignee_id: string | null;
  status: TaskStatus;
  due_date: string | null;
};

export async function createTask(input: TaskInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .insert(input)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function updateTask(id: string, patch: Partial<TaskInput>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function deleteTask(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data: true };
}

export type VacationRequestInput = {
  employee_id: string;
  start_date: string;
  end_date: string;
  notes: string | null;
};

export async function createVacationRequest(input: VacationRequestInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vacation_requests")
    .insert({ ...input, status: "pendiente" as VacationStatus })
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function updateVacationStatus(id: string, status: VacationStatus) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vacation_requests")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function deleteVacationRequest(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vacation_requests").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data: true };
}

export type SalaryPaymentInput = {
  employee_id: string;
  payment_date: string;
  amount: number;
  period: string | null;
  notes: string | null;
};

export async function addSalaryPayment(input: SalaryPaymentInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("salary_payments")
    .insert(input)
    .select("*")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data };
}

export async function deleteSalaryPayment(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("salary_payments").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/equipo");
  return { data: true };
}
