"use client";

import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { TaskCard } from "./TaskCard";
import { Plus } from "lucide-react";

export function KanbanColumn({ column, tasks, addTask, deleteTask }: { column: any; tasks: any[]; addTask?: (colId: string) => void; deleteTask?: (id: string) => void }) {
  const { setNodeRef } = useSortable({
    id: column.id,
    data: { type: "Column", column },
  });

  return (
    <div ref={setNodeRef} className="flex flex-col w-80 bg-slate-900/80 rounded-2xl p-4 border border-slate-800 h-fit max-h-[80vh]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm tracking-wide text-slate-50 uppercase">
          {column.title} <span className="ml-2 text-slate-500 font-normal">{tasks.length}</span>
        </h3>
      </div>

      <div className="flex-grow overflow-y-auto pr-1">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} deleteTask={deleteTask} />
          ))}
        </SortableContext>
      </div>

      {typeof addTask === "function" && (
        <button
          onClick={() => addTask(column.id)}
          className="mt-3 flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-dashed border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500 hover:bg-slate-800/50 transition-all text-sm font-medium"
        >
          <Plus size={16} /> Kart Ekle
        </button>
      )}
    </div>
  );
}