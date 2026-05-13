'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, Reorder, useDragControls } from 'framer-motion';
import { Trash2, CheckCircle, Circle, Edit3, X, Check, GripVertical } from 'lucide-react';
import { Todo, useTodoStore } from '../store/useTodoStore';

interface TodoItemProps {
  todo: Todo;
  isDraggable?: boolean;
}

export default function TodoItem({ todo, isDraggable = true }: TodoItemProps) {
  const { toggleTodo, removeTodo, updateTodo } = useTodoStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const handleUpdate = () => {
    if (editText.trim() && editText !== todo.text) {
      updateTodo(todo.id, editText.trim());
    } else {
      setEditText(todo.text);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUpdate();
    if (e.key === 'Escape') {
      setEditText(todo.text);
      setIsEditing(false);
    }
  };

  return (
    <Reorder.Item
      value={todo}
      dragListener={false} // Always use drag handle for better control
      dragControls={dragControls}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={`todo-item flex items-center justify-between p-4 rounded-xl glass-card group select-none ${
        !isDraggable ? 'cursor-default' : ''
      }`}
    >
      <div className="flex items-center gap-3 flex-1 overflow-hidden">
        {/* Drag Handle - Only visible and active when isDraggable is true */}
        {isDraggable && (
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="cursor-grab active:cursor-grabbing p-1 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <GripVertical className="w-5 h-5" />
          </div>
        )}

        <button
          onClick={() => toggleTodo(todo.id)}
          className={`transition-colors duration-200 shrink-0 ${
            todo.completed ? 'text-green-400' : 'text-slate-400 hover:text-slate-300'
          } ${!isDraggable ? 'ml-2' : ''}`}
        >
          {todo.completed ? (
            <CheckCircle className="w-6 h-6" />
          ) : (
            <Circle className="w-6 h-6" />
          )}
        </button>

        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleUpdate}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-lg text-slate-200 focus:outline-none border-b border-accent/50"
          />
        ) : (
          <span
            className={`text-lg transition-all duration-300 truncate cursor-pointer flex-1 ${
              todo.completed ? 'text-slate-500 line-through' : 'text-slate-200'
            }`}
            onClick={() => !todo.completed && setIsEditing(true)}
          >
            {todo.text}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0 ml-4">
        {isEditing ? (
          <>
            <button
              onClick={handleUpdate}
              className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-all"
            >
              <Check className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                setEditText(todo.text);
                setIsEditing(false);
              }}
              className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </>
        ) : (
          <>
            {!todo.completed && (
              <button
                onClick={() => setIsEditing(true)}
                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-accent hover:bg-accent/10 rounded-lg transition-all duration-200"
                aria-label="Edit task"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => removeTodo(todo.id)}
              className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-200"
              aria-label="Delete task"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </Reorder.Item>
  );
}
