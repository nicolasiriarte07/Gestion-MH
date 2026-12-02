"use client";

import { useState } from "react";
import type { Employee, EquipoTask, SalaryPayment, VacationRequest } from "@/lib/types";
import EquipoTabs, { type EquipoTab } from "./EquipoTabs";
import TasksTab from "./TasksTab";
import VacationsTab from "./VacationsTab";
import SalariesTab from "./SalariesTab";
import EmployeesTab from "./EmployeesTab";

export default function EquipoView({
  employees,
  tasks,
  vacationRequests,
  salaryPayments,
}: {
  employees: Employee[];
  tasks: EquipoTask[];
  vacationRequests: VacationRequest[];
  salaryPayments: SalaryPayment[];
}) {
  const [tab, setTab] = useState<EquipoTab>("tareas");

  return (
    <div className="font-inter space-y-6">
      <EquipoTabs active={tab} onSelect={setTab} />

      {tab === "tareas" && <TasksTab tasks={tasks} employees={employees} />}
      {tab === "vacaciones" && <VacationsTab requests={vacationRequests} employees={employees} />}
      {tab === "sueldos" && <SalariesTab employees={employees} payments={salaryPayments} />}
      {tab === "empleados" && <EmployeesTab employees={employees} />}
    </div>
  );
}
