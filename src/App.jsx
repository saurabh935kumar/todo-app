import React, { useState, useEffect, useRef, useCallback } from "react";

/*
  Todo App — React + localStorage
  Features: Create, Read, Update, Delete tasks
  - Add tasks
  - Edit tasks inline
  - Delete tasks
  - Toggle complete/incomplete
  - Filter: All / Active / Completed
  - Persists to localStorage (survives page refresh)

  Design: warm "notebook" theme instead of a generic flat app —
  cream paper background, ink-navy text, terracotta accent for
  primary actions, sage green for completed state, serif display
  type for the heading paired with clean sans body text.
*/

const STORAGE_KEY = "todo-app-tasks";

const COLORS = {
  paper: "#F6F1E7",
  paperCard: "#FFFCF6",
  ink: "#2B2620",
  inkSoft: "#6B6255",
  terracotta: "#C1683B",
  terracottaDark: "#A8532C",
  sage: "#6E8B6B",
  sageSoft: "#DCE6D8",
  line: "#E3DACB",
  danger: "#B4463F",
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to load tasks from localStorage", e);
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error("Failed to save tasks to localStorage", e);
  }
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function CheckMark({ checked }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M3 8.5L6.2 11.7L13 4.5"
        stroke={checked ? COLORS.paperCard : "transparent"}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M3 4.5H13M6.2 4.5V3.2C6.2 2.7 6.6 2.3 7.1 2.3H8.9C9.4 2.3 9.8 2.7 9.8 3.2V4.5M11.6 4.5V12.5C11.6 13.1 11.1 13.6 10.5 13.6H5.5C4.9 13.6 4.4 13.1 4.4 12.5V4.5H11.6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M11.3 2.3L13.7 4.7L5.4 13H3V10.6L11.3 2.3Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TaskRow({ task, onToggle, onDelete, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.setSelectionRange(draft.length, draft.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      setDraft(task.text);
      setIsEditing(false);
      return;
    }
    onSave(task.id, trimmed);
    setIsEditing(false);
  };

  const cancelEdit = () => {
    setDraft(task.text);
    setIsEditing(false);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: COLORS.paperCard,
        border: `1px solid ${COLORS.line}`,
        borderRadius: 10,
        padding: "12px 14px",
        marginBottom: 8,
      }}
    >
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? "Mark as active" : "Mark as complete"}
        style={{
          flexShrink: 0,
          width: 22,
          height: 22,
          borderRadius: 6,
          border: `1.6px solid ${task.done ? COLORS.sage : COLORS.inkSoft}`,
          background: task.done ? COLORS.sage : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          padding: 0,
        }}
      >
        <CheckMark checked={task.done} />
      </button>

      {isEditing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitEdit();
            if (e.key === "Escape") cancelEdit();
          }}
          onBlur={commitEdit}
          style={{
            flex: 1,
            fontSize: 15,
            fontFamily: "'Inter', system-ui, sans-serif",
            color: COLORS.ink,
            border: `1px solid ${COLORS.terracotta}`,
            borderRadius: 6,
            padding: "4px 8px",
            outline: "none",
            background: "#FFFEFB",
          }}
        />
      ) : (
        <span
          onDoubleClick={() => setIsEditing(true)}
          style={{
            flex: 1,
            fontSize: 15,
            color: task.done ? COLORS.inkSoft : COLORS.ink,
            textDecoration: task.done ? "line-through" : "none",
            wordBreak: "break-word",
            cursor: "text",
          }}
          title="Double-click to edit"
        >
          {task.text}
        </span>
      )}

      {!isEditing && (
        <button
          onClick={() => setIsEditing(true)}
          aria-label="Edit task"
          style={{
            flexShrink: 0,
            background: "transparent",
            border: "none",
            color: COLORS.inkSoft,
            cursor: "pointer",
            padding: 4,
            display: "flex",
          }}
        >
          <EditIcon />
        </button>
      )}
      <button
        onClick={() => onDelete(task.id)}
        aria-label="Delete task"
        style={{
          flexShrink: 0,
          background: "transparent",
          border: "none",
          color: COLORS.danger,
          cursor: "pointer",
          padding: 4,
          display: "flex",
        }}
      >
        <TrashIcon />
      </button>
    </div>
  );
}

export default function TodoApp() {
  const [tasks, setTasks] = useState(loadTasks);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed

  // persist on every change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      { id: uid(), text: trimmed, done: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
  }, [input]);

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const saveEdit = (id, newText) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: newText } : t))
    );
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "completed") return t.done;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.done).length;
  const completedCount = tasks.length - activeCount;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.paper,
        fontFamily: "'Inter', system-ui, sans-serif",
        display: "flex",
        justifyContent: "center",
        padding: "48px 16px 64px",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');
        input::placeholder { color: #A79C89; }
        .task-scroll::-webkit-scrollbar { width: 6px; }
        .task-scroll::-webkit-scrollbar-thumb { background: ${COLORS.line}; border-radius: 4px; }
      `}</style>

      <div style={{ width: "100%", maxWidth: 460 }}>
        <h1
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 600,
            fontSize: 34,
            color: COLORS.ink,
            marginBottom: 4,
          }}
        >
          Today's tasks
        </h1>
        <p style={{ color: COLORS.inkSoft, fontSize: 14, marginBottom: 24 }}>
          {activeCount} active · {completedCount} completed
        </p>

        {/* add task */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
            placeholder="Add a new task…"
            style={{
              flex: 1,
              padding: "12px 14px",
              fontSize: 15,
              borderRadius: 10,
              border: `1px solid ${COLORS.line}`,
              background: COLORS.paperCard,
              color: COLORS.ink,
              outline: "none",
            }}
          />
          <button
            onClick={addTask}
            style={{
              padding: "0 20px",
              borderRadius: 10,
              border: "none",
              background: COLORS.terracotta,
              color: "#FFF8F0",
              fontSize: 15,
              fontWeight: 500,
              cursor: "pointer",
            }}
            onMouseDown={(e) => e.preventDefault()}
          >
            Add
          </button>
        </div>

        {/* filters */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          {[
            { key: "all", label: "All" },
            { key: "active", label: "Active" },
            { key: "completed", label: "Completed" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "6px 14px",
                borderRadius: 20,
                border: `1px solid ${filter === f.key ? COLORS.terracotta : COLORS.line}`,
                background: filter === f.key ? COLORS.terracotta : "transparent",
                color: filter === f.key ? "#FFF8F0" : COLORS.inkSoft,
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {f.label}
            </button>
          ))}
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              style={{
                marginLeft: "auto",
                padding: "6px 12px",
                borderRadius: 20,
                border: "none",
                background: "transparent",
                color: COLORS.danger,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Clear completed
            </button>
          )}
        </div>

        {/* task list */}
        <div className="task-scroll" style={{ maxHeight: 520, overflowY: "auto", paddingRight: 2 }}>
          {filteredTasks.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "48px 16px",
                color: COLORS.inkSoft,
                fontSize: 14,
                background: COLORS.paperCard,
                borderRadius: 10,
                border: `1px dashed ${COLORS.line}`,
              }}
            >
              {tasks.length === 0
                ? "No tasks yet — add your first one above."
                : `No ${filter} tasks.`}
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onSave={saveEdit}
              />
            ))
          )}
        </div>

        <p style={{ color: COLORS.inkSoft, fontSize: 12, marginTop: 20, textAlign: "center" }}>
          Tip: double-click a task to edit it. Your list is saved automatically.
        </p>
      </div>
    </div>
  );
}
