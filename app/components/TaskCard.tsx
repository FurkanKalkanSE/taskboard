"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2, Calendar, User } from "lucide-react";

export function TaskCard({ task, deleteTask }: { task: any; deleteTask?: (id: string) => void }) {
  const { 
    setNodeRef, 
    attributes, 
    listeners, 
    transform, 
    transition, 
    isDragging 
  } = useSortable({
    id: task.id,
    data: { type: "Task", task },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-slate-800/50 border-2 border-blue-500/50 rounded-xl p-4 mb-3 h-[100px] opacity-50"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group bg-slate-800 p-4 mb-3 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all cursor-grab active:cursor-grabbing shadow-sm relative overflow-hidden"
    >
      {/* Kart Başlığı ve Silme Butonu */}
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-semibold text-slate-50 pr-8 leading-tight">
          {task.title}
        </h4>
        
        {typeof deleteTask === "function" && (
          <button
            onPointerDown={(e) => {
              e.stopPropagation(); 
              deleteTask(task.id);
            }}
            className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 absolute right-2 top-2"
            title="Kartı Sil"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Kart Açıklaması */}
      {task.description && (
        <p className="text-[11px] text-slate-400 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Alt Bilgi Rozetleri (Etiket, Tarih, Sorumlu) */}
      <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-slate-700/50">
        {task.tag && (
          <span className="text-[10px] font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 uppercase tracking-wider">
            {task.tag}
          </span>
        )}
        
        {task.dueDate && (
          <span className="text-[10px] font-medium bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1">
            <Calendar size={10} /> {task.dueDate}
          </span>
        )}

        {task.assignee && (
          <span className="text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1 ml-auto">
            <User size={10} strokeWidth={3} /> {task.assignee}
          </span>
        )}
      </div>
    </div>
  );
}