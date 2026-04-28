"use client";

import { useState, useEffect } from "react";
import {
  DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, TouchSensor
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";

const defaultColumns = [
  { id: "todo", title: "Yapılacaklar" },
  { id: "in-progress", title: "Devam Edenler" },
  { id: "done", title: "Tamamlananlar" },
];

const defaultTasks = [
  { id: "1", columnId: "todo", title: "Proje Hazır", description: "Tüm özellikler eklendi.", tag: "Core", dueDate: "28.04.2026", assignee: "Furkan Kalkan" },
];

export function KanbanBoard() {
  const [columns] = useState(defaultColumns);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTask, setActiveTask] = useState<any | null>(null);
  const [isReady, setIsReady] = useState(false);

  // --- EKLEME MODALI STATE'LERİ ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeColId, setActiveColId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTag, setNewTag] = useState("Feature");
  const [newDueDate, setNewDueDate] = useState("");
  const [newAssignee, setNewAssignee] = useState("");

  // --- SİLME MODALI STATE'LERİ (YENİ) ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  useEffect(() => {
    const savedTasks = localStorage.getItem("taskflow-v2");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      setTasks(defaultTasks);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) {
      localStorage.setItem("taskflow-v2", JSON.stringify(tasks));
    }
  }, [tasks, isReady]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const openAddModal = (columnId: string) => {
    setActiveColId(columnId);
    setNewTitle("");
    setNewDesc("");
    setNewTag("Feature");
    setNewDueDate("");
    setNewAssignee("");
    setIsModalOpen(true);
  };

  const handleSaveCard = () => {
    if (!newTitle.trim()) return;

    let formattedDate = undefined;
    if (newDueDate) {
      const [year, month, day] = newDueDate.split("-");
      formattedDate = `${day}.${month}.${year}`;
    }

    const newTask = {
      id: Math.random().toString(36).substring(2, 9),
      columnId: activeColId,
      title: newTitle,
      description: newDesc.trim() !== "" ? newDesc : undefined,
      tag: newTag,
      dueDate: formattedDate,
      assignee: newAssignee.trim() !== "" ? newAssignee.trim() : undefined,
    };
    
    setTasks((prev) => [...prev, newTask]);
    setIsModalOpen(false);
  };

  const openDeleteModal = (taskId: string) => {
    setTaskToDelete(taskId);
    setIsDeleteModalOpen(true);
  };


  const confirmDelete = () => {
    if (taskToDelete) {
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete));
    }
    setIsDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  function onDragStart(event: any) {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  }

  function onDragOver(event: any) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveTask) return;

    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);
        if (tasks[activeIndex].columnId !== tasks[overIndex].columnId) {
          const newTasks = [...tasks];
          newTasks[activeIndex].columnId = tasks[overIndex].columnId;
          return arrayMove(newTasks, activeIndex, overIndex);
        }
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const newTasks = [...tasks];
        newTasks[activeIndex].columnId = String(overId);
        return arrayMove(newTasks, activeIndex, activeIndex);
      });
    }
  }

  function onDragEnd() {
    setActiveTask(null);
  }

  if (!isReady) return <div className="text-slate-400 p-8">Yükleniyor...</div>;

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
        <div className="flex gap-6 pt-8 overflow-x-auto items-start h-[calc(100vh-120px)]">
          {columns.map((col) => (
            <KanbanColumn 
              key={col.id} 
              column={col} 
              tasks={tasks.filter((t) => t.columnId === col.id)} 
              addTask={openAddModal} 
              deleteTask={openDeleteModal} 
            />
          ))}
        </div>
        <DragOverlay>{activeTask ? <TaskCard task={activeTask} /> : null}</DragOverlay>
      </DndContext>

      {/* --- KART EKLEME MODALI --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm px-4">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-lg font-bold text-slate-50 mb-4">Yeni Kart Ekle</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Başlık</label>
                <input
                  autoFocus
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Görev başlığı..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Açıklama (İsteğe Bağlı)</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Görev detayları..."
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-blue-500 transition-colors resize-none placeholder:text-slate-600"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-400 mb-1">Kategori / Etiket</label>
                  <select
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="Feature">Feature (Özellik)</option>
                    <option value="Bugfix">Bugfix (Hata)</option>
                    <option value="Core">Core (Altyapı)</option>
                    <option value="Design">Design (Tasarım)</option>
                    <option value="Task">Task (Görev)</option>
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-400 mb-1">Son Tarih</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    style={{ colorScheme: 'dark' }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Sorumlu Kişi (İsteğe Bağlı)</label>
                <input
                  type="text"
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  placeholder="Örn: Ali, Ayşe..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-50 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
                />
              </div>

            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-700 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleSaveCard}
                disabled={!newTitle.trim()}
                className="flex-1 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SİLME ONAY MODALI */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm px-4">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-500/10 mb-4">
              <span className="text-red-500 text-xl">⚠️</span>
            </div>
            <h2 className="text-lg font-bold text-slate-50 mb-2">Kartı Sil</h2>
            <p className="text-sm text-slate-400 mb-6">
              Bu kartı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setTaskToDelete(null);
                }}
                className="flex-1 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-700 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 rounded-lg text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors border border-red-500/20"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}