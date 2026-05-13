"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Plus,
  ListTodo,
  Sparkles,
  SortAsc,
  Clock,
  CheckCircle2,
  GripVertical,
  Folder,
  LayoutGrid,
} from "lucide-react";
import { useTodoStore, Todo } from "../store/useTodoStore";
import TodoItem from "./TodoItem";

type SortType = "manual" | "newest" | "oldest" | "status";

export default function TodoApp() {
  const [mounted, setMounted] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [categoryValue, setCategoryValue] = useState("");
  const [categorySorts, setCategorySorts] = useState<Record<string, SortType>>(
    {},
  );
  const { todos, addTodo, clearCompleted, reorderTodos } = useTodoStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(todos.map((t) => t.category || "General"));
    return Array.from(cats);
  }, [todos]);

  // Group and sort todos by category independently
  const groupedSortedTodos = useMemo(() => {
    const groups: Record<string, Todo[]> = {};

    // First, group them
    todos.forEach((todo) => {
      const cat = todo.category || "General";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(todo);
    });

    // Then, sort each group independently based on its own sort mode
    Object.keys(groups).forEach((cat) => {
      const sortMode = categorySorts[cat] || "manual";
      const list = [...groups[cat]];

      switch (sortMode) {
        case "oldest":
          groups[cat] = list.sort((a, b) => a.createdAt - b.createdAt);
          break;
        case "status":
          groups[cat] = list.sort((a, b) =>
            a.completed === b.completed ? 0 : a.completed ? 1 : -1,
          );
          break;
        case "newest":
          groups[cat] = list.sort((a, b) => b.createdAt - a.createdAt);
          break;
        case "manual":
        default:
          // Keep the order as it is in the todos array (manual)
          groups[cat] = list;
          break;
      }
    });

    return groups;
  }, [todos, categorySorts]);

  const handleReorderInCategory = (category: string, newItems: Todo[]) => {
    if (categorySorts[category] && categorySorts[category] !== "manual") return;

    const newGlobalTodos = [...todos];
    const categoryIndices = todos
      .map((t, idx) =>
        t.category === category || (!t.category && category === "General")
          ? idx
          : -1,
      )
      .filter((idx) => idx !== -1);

    categoryIndices.forEach((globalIdx, i) => {
      newGlobalTodos[globalIdx] = newItems[i];
    });

    reorderTodos(newGlobalTodos);
  };

  const toggleSortMode = (category: string, mode: SortType) => {
    setCategorySorts((prev) => ({
      ...prev,
      [category]: mode,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      addTodo(inputValue.trim(), categoryValue.trim() || "General");
      setInputValue("");
    }
  };

  if (!mounted) return null;

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="max-w-2xl mx-auto pt-16 px-4 pb-20">
      <header className="mb-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full glass-card text-accent text-sm font-medium"
        >
          <Sparkles className="w-4 h-4" />
          <span>Be Productive!</span>
        </motion.div>
        <h1 className="text-5xl font-extrabold tracking-tight mb-3 bg-gradient-to-r from-white via-slate-300 to-slate-500 bg-clip-text text-transparent">
          My Tasks
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mb-10 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Folder className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={categoryValue}
              onChange={(e) => setCategoryValue(e.target.value)}
              placeholder="Category (e.g. Work, Home)"
              className="w-full pl-12 pr-4 py-4 rounded-xl input-glass text-base"
            />
          </div>
        </div>
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new task..."
            className="w-full pl-6 pr-16 py-5 text-lg rounded-2xl input-glass"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-3 top-3 p-3 rounded-xl btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </form>

      <div className="flex items-center justify-between px-2 mb-8">
        <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
          <LayoutGrid className="w-4 h-4" />
          <span>{todos.length} total tasks</span>
          <span className="mx-1">•</span>
          <span className="text-accent">{completedCount} completed</span>
        </div>
      </div>

      <div className="space-y-12">
        <AnimatePresence mode="popLayout" initial={false}>
          {Object.entries(groupedSortedTodos).length > 0 ? (
            Object.entries(groupedSortedTodos).map(([category, items]) => {
              const currentSort = categorySorts[category] || "manual";

              return (
                <motion.section
                  key={category}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Category Header with Sorting Controls */}
                  <div className="flex items-center justify-between px-2 gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/20">
                        <Folder className="w-4 h-4 text-accent" />
                      </div>
                      <h2 className="text-xl font-semibold text-slate-200">
                        {category}
                      </h2>
                      <span className="text-xs font-medium text-slate-500 bg-white/5 px-2 py-1 rounded-md">
                        {items.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 scale-90 origin-right">
                      <button
                        onClick={() => toggleSortMode(category, "manual")}
                        className={`p-1.5 rounded-lg transition-all ${
                          currentSort === "manual"
                            ? "bg-accent text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                        title="Manual Order"
                      >
                        <GripVertical className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleSortMode(category, "newest")}
                        className={`p-1.5 rounded-lg transition-all ${
                          currentSort === "newest"
                            ? "bg-accent text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                        title="Newest"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleSortMode(category, "oldest")}
                        className={`p-1.5 rounded-lg transition-all ${
                          currentSort === "oldest"
                            ? "bg-accent text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                        title="Oldest"
                      >
                        <SortAsc className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleSortMode(category, "status")}
                        className={`p-1.5 rounded-lg transition-all ${
                          currentSort === "status"
                            ? "bg-accent text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                        title="By Status"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <Reorder.Group
                    axis="y"
                    values={items}
                    onReorder={(newItems) =>
                      handleReorderInCategory(category, newItems)
                    }
                    className="space-y-3"
                  >
                    {items.map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        isDraggable={currentSort === "manual"}
                      />
                    ))}
                  </Reorder.Group>
                </motion.section>
              );
            })
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700/50">
                <ListTodo className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-500">Your collection is empty.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {completedCount > 0 && (
          <div className="pt-8 text-center">
            <button
              onClick={clearCompleted}
              className="text-sm text-slate-500 hover:text-red-400 transition-colors py-2.5 px-6 rounded-xl glass-card hover:bg-red-400/5"
            >
              Clear Completed Tasks
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
