"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { TASK_STATUSES, type Employee, type EquipoTask, type TaskStatus } from "@/lib/types";
import Button from "@/components/ds/Button";
import {
  TASK_STATUS_COLUMN_CLASSES,
  TASK_STATUS_LABELS,
  isOverdue,
  todayISO,
} from "./helpers";
import { updateTask } from "./actions";
import TaskCard from "./TaskCard";
import TaskFormModal from "./TaskFormModal";

// Drag & drop nativo (sin librería), mismo esqueleto que
// LeadsKanbanView.tsx del CRM: cada TaskCard es "draggable" y pone su id
// en dataTransfer; cada columna acepta el drop y actualiza el estado.
export default function TasksTab({
  tasks,
  employees,
}: {
  tasks: EquipoTask[];
  employees: Employee[];
}) {
  const router = useRouter();
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);
  const [showModal, setShowModal] = useState(false);
  const employeeById = new Map(employees.map((e) => [e.id, e]));
  const today = todayISO();
  const overdueCount = tasks.filter(
    (t) => t.status !== "hecho" && isOverdue(t.due_date, today)
  ).length;

  function tasksByStatus(status: TaskStatus): EquipoTask[] {
    return tasks
      .filter((t) => t.status === status)
      .sort((a, b) => (a.due_date ?? "9999-99-99").localeCompare(b.due_date ?? "9999-99-99"));
  }

  async function handleDrop(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    setDragOverStatus(null);
    const id = e.dataTransfer.getData("text/plain");
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    const result = await updateTask(id, { status });
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="font-inter space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-mh-ink-muted">
          {overdueCount > 0 ? (
            <span className="font-semibold text-red-600">
              {overdueCount} tarea(s) vencida(s)
            </span>
          ) : (
            "Arrastrá una tarjeta para cambiar de estado."
          )}
        </p>
        <Button icon={<Plus size={16} />} onClick={() => setShowModal(true)}>
          Nueva tarea
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {TASK_STATUSES.map((status) => {
          const statusTasks = tasksByStatus(status);
          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStatus(status);
              }}
              onDragLeave={() => setDragOverStatus((s) => (s === status ? null : s))}
              onDrop={(e) => handleDrop(e, status)}
              className={`flex flex-col gap-3 rounded-2xl border p-3 transition-colors ${
                dragOverStatus === status
                  ? "border-mh-pink bg-mh-pink-light/30"
                  : "border-mh-border bg-mh-bg"
              }`}
            >
              <div
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-bold ${TASK_STATUS_COLUMN_CLASSES[status]}`}
              >
                <span>{TASK_STATUS_LABELS[status]}</span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs">
                  {statusTasks.length}
                </span>
              </div>
              <div className="min-h-[80px] space-y-2">
                {statusTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    employees={employees}
                    assignee={task.assignee_id ? (employeeById.get(task.assignee_id) ?? null) : null}
                  />
                ))}
                {statusTasks.length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-mh-ink-muted">
                    Sin tareas en esta columna.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <TaskFormModal
          employees={employees}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
