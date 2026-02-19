import { useState, useEffect } from "react";
import {
  TASK_TYPES,
  STATUSES,
  PRIORITIES,
  STATUS_COLORS,
  PRIORITY_COLORS,
  TYPE_COLORS,
  STORAGE_KEY,
  SAMPLE_TASKS,
} from "./constants";

const genId = () => Math.random().toString(36).substr(2, 9);

/* ── Tiny reusable components ── */

const Badge = ({ color, children, small }) => (
  <span
    style={{
      background: color + "18",
      color,
      border: `1px solid ${color}40`,
      borderRadius: 6,
      padding: small ? "1px 6px" : "2px 8px",
      fontSize: small ? 10 : 11,
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

const Modal = ({ open, onClose, children }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#1a1a2e",
          borderRadius: 12,
          padding: 24,
          width: "90%",
          maxWidth: 560,
          maxHeight: "85vh",
          overflow: "auto",
          border: "1px solid #2a2a4a",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

const SelectField = ({ label, value, onChange, options }) => (
  <div style={{ flex: 1, minWidth: 130 }}>
    <label
      style={{ fontSize: 11, color: "#9ca3af", display: "block", marginBottom: 4 }}
    >
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: "100%",
        padding: "8px 10px",
        borderRadius: 8,
        border: "1px solid #2a2a4a",
        background: "#0f0f23",
        color: "#e5e7eb",
        fontSize: 13,
        outline: "none",
      }}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </div>
);

const InputField = ({ label, value, onChange, placeholder, type = "text", rows }) => (
  <div style={{ flex: 1, minWidth: 140 }}>
    <label
      style={{ fontSize: 11, color: "#9ca3af", display: "block", marginBottom: 4 }}
    >
      {label}
    </label>
    {rows ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: 8,
          border: "1px solid #2a2a4a",
          background: "#0f0f23",
          color: "#e5e7eb",
          fontSize: 13,
          outline: "none",
          resize: "vertical",
          fontFamily: "inherit",
          boxSizing: "border-box",
        }}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: 8,
          border: "1px solid #2a2a4a",
          background: "#0f0f23",
          color: "#e5e7eb",
          fontSize: 13,
          outline: "none",
          boxSizing: "border-box",
        }}
      />
    )}
  </div>
);

/* ── Main Component ── */

export default function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("kanban");
  const [filterType, setFilterType] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [saveStatus, setSaveStatus] = useState("");
  const [form, setForm] = useState({
    name: "",
    type: "FD",
    status: "To Do",
    priority: "Medium",
    due: "",
    assignee: "Albert",
    notes: "",
    tag: "",
  });

  // Load tasks on mount
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY);
        if (r?.value) {
          const p = JSON.parse(r.value);
          if (Array.isArray(p) && p.length) {
            setTasks(p);
            setLoaded(true);
            return;
          }
        }
      } catch (e) {
        // ignore
      }
      setTasks(SAMPLE_TASKS);
      setLoaded(true);
    })();
  }, []);

  // Persist tasks on change
  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set(STORAGE_KEY, JSON.stringify(tasks));
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus(""), 1500);
      } catch (e) {
        setSaveStatus("error");
        setTimeout(() => setSaveStatus(""), 3000);
      }
    })();
  }, [tasks, loaded]);

  const filtered = tasks.filter(
    (t) =>
      (filterType === "All" || t.type === filterType) &&
      (filterPriority === "All" || t.priority === filterPriority) &&
      (!search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.tag.toLowerCase().includes(search.toLowerCase()) ||
        t.notes.toLowerCase().includes(search.toLowerCase()))
  );

  const openNew = () => {
    setEditTask(null);
    setForm({
      name: "",
      type: "FD",
      status: "To Do",
      priority: "Medium",
      due: "",
      assignee: "Albert",
      notes: "",
      tag: "",
    });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditTask(t);
    setForm({ ...t });
    setModalOpen(true);
  };

  const saveTask = () => {
    if (!form.name.trim()) return;
    if (editTask)
      setTasks((p) =>
        p.map((t) => (t.id === editTask.id ? { ...form, id: t.id } : t))
      );
    else setTasks((p) => [{ ...form, id: genId() }, ...p]);
    setModalOpen(false);
  };

  const remove = (id) => setTasks((p) => p.filter((t) => t.id !== id));

  const resetData = async () => {
    try {
      await window.storage.delete(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
    setTasks(SAMPLE_TASKS);
  };

  const onDragStart = (id) => setDragId(id);
  const onDrop = (status) => {
    if (dragId) {
      setTasks((p) =>
        p.map((t) => (t.id === dragId ? { ...t, status } : t))
      );
      setDragId(null);
    }
  };

  const isOverdue = (due) => due && new Date(due) < new Date();

  const stats = {
    total: tasks.length,
    done: tasks.filter((t) => t.status === "Done").length,
    blocked: tasks.filter((t) => t.status === "Blocked").length,
    overdue: tasks.filter((t) => isOverdue(t.due) && t.status !== "Done").length,
  };

  const TaskCard = ({ t, compact }) => (
    <div
      draggable
      onDragStart={() => onDragStart(t.id)}
      onClick={() => openEdit(t)}
      style={{
        background: "#12122a",
        borderRadius: 10,
        padding: compact ? "10px 12px" : "14px 16px",
        border: `1px solid ${
          isOverdue(t.due) && t.status !== "Done" ? "#ef444460" : "#2a2a4a"
        }`,
        cursor: "pointer",
        transition: "all 0.15s",
        marginBottom: compact ? 8 : 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#4a4a6a";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor =
          isOverdue(t.due) && t.status !== "Done" ? "#ef444460" : "#2a2a4a";
        e.currentTarget.style.transform = "none";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#e5e7eb",
            lineHeight: 1.3,
            flex: 1,
          }}
        >
          {t.name}
        </span>
        <Badge color={PRIORITY_COLORS[t.priority]} small>
          {t.priority}
        </Badge>
      </div>
      <div
        style={{
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Badge color={TYPE_COLORS[t.type]} small>
          {t.type}
        </Badge>
        {!compact && (
          <Badge color={STATUS_COLORS[t.status]} small>
            {t.status}
          </Badge>
        )}
        {t.tag && (
          <span
            style={{
              fontSize: 10,
              color: "#6b7280",
              fontFamily: "monospace",
            }}
          >
            {t.tag}
          </span>
        )}
      </div>
      {t.due && (
        <div
          style={{
            fontSize: 11,
            color:
              isOverdue(t.due) && t.status !== "Done" ? "#ef4444" : "#6b7280",
            marginTop: 8,
          }}
        >
          {isOverdue(t.due) && t.status !== "Done" ? "!! " : ""}Due:{" "}
          {new Date(t.due + "T00:00:00").toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </div>
      )}
      {t.notes && !compact && (
        <div
          style={{
            fontSize: 11,
            color: "#6b7280",
            marginTop: 6,
            lineHeight: 1.4,
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {t.notes}
        </div>
      )}
    </div>
  );

  /* ── Loading state ── */
  if (!loaded)
    return (
      <div
        style={{
          background: "#0a0a1a",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#6b7280",
          fontFamily: "-apple-system, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14, marginBottom: 8 }}>Loading tasks...</div>
          <div
            style={{
              width: 32,
              height: 32,
              border: "3px solid #2a2a4a",
              borderTopColor: "#8b5cf6",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto",
            }}
          />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      </div>
    );

  /* ── Main render ── */
  return (
    <div
      style={{
        background: "#0a0a1a",
        minHeight: "100vh",
        color: "#e5e7eb",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #12122a 0%, #1a1a3e 100%)",
          borderBottom: "1px solid #2a2a4a",
          padding: "16px 20px",
          paddingTop: 36, // extra space for macOS traffic lights
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ERP+ Task Manager
              </h1>
              {saveStatus === "saved" && (
                <span
                  style={{
                    fontSize: 10,
                    color: "#10b981",
                    background: "#10b98118",
                    padding: "2px 8px",
                    borderRadius: 10,
                  }}
                >
                  Saved
                </span>
              )}
              {saveStatus === "error" && (
                <span
                  style={{
                    fontSize: 10,
                    color: "#ef4444",
                    background: "#ef444418",
                    padding: "2px 8px",
                    borderRadius: 10,
                  }}
                >
                  Save failed
                </span>
              )}
            </div>
            <span style={{ fontSize: 11, color: "#6b7280" }}>
              Ralph Lauren - S/4HANA Finance
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 4,
                background: "#0f0f23",
                borderRadius: 8,
                padding: 3,
                border: "1px solid #2a2a4a",
              }}
            >
              {["kanban", "list"].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 6,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 500,
                    background: view === v ? "#3b82f6" : "transparent",
                    color: view === v ? "#fff" : "#9ca3af",
                  }}
                >
                  {v === "kanban" ? "Board" : "List"}
                </button>
              ))}
            </div>
            <button
              onClick={openNew}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              + Add Task
            </button>
            <button
              onClick={resetData}
              title="Reset to sample data"
              style={{
                padding: "7px 10px",
                borderRadius: 8,
                border: "1px solid #2a2a4a",
                cursor: "pointer",
                background: "transparent",
                color: "#6b7280",
                fontSize: 11,
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
          {[
            { l: "Total", v: stats.total, c: "#8b5cf6" },
            { l: "Done", v: stats.done, c: "#10b981" },
            { l: "Blocked", v: stats.blocked, c: "#ef4444" },
            { l: "Overdue", v: stats.overdue, c: "#f59e0b" },
          ].map((s) => (
            <div
              key={s.l}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <span style={{ fontSize: 18, fontWeight: 700, color: s.c }}>
                {s.v}
              </span>
              <span style={{ fontSize: 11, color: "#6b7280" }}>{s.l}</span>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 12,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks or tags..."
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #2a2a4a",
              background: "#0f0f23",
              color: "#e5e7eb",
              fontSize: 12,
              outline: "none",
              width: 200,
            }}
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 8,
              border: "1px solid #2a2a4a",
              background: "#0f0f23",
              color: "#e5e7eb",
              fontSize: 12,
            }}
          >
            <option value="All">All Types</option>
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 8,
              border: "1px solid #2a2a4a",
              background: "#0f0f23",
              color: "#e5e7eb",
              fontSize: 12,
            }}
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main content area */}
      <div style={{ padding: "16px 20px" }}>
        {view === "kanban" ? (
          <div
            style={{
              display: "flex",
              gap: 12,
              overflowX: "auto",
              paddingBottom: 16,
            }}
          >
            {STATUSES.map((status) => {
              const col = filtered.filter((t) => t.status === status);
              return (
                <div
                  key={status}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(status)}
                  style={{
                    minWidth: 240,
                    flex: 1,
                    background: "#0f0f23",
                    borderRadius: 12,
                    border: "1px solid #2a2a4a",
                    padding: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: STATUS_COLORS[status],
                        }}
                      />
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#e5e7eb",
                        }}
                      >
                        {status}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#6b7280",
                        background: "#1a1a2e",
                        padding: "1px 7px",
                        borderRadius: 10,
                      }}
                    >
                      {col.length}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {col.map((t) => (
                      <TaskCard key={t.id} t={t} compact />
                    ))}
                    {!col.length && (
                      <div
                        style={{
                          fontSize: 11,
                          color: "#4a4a6a",
                          textAlign: "center",
                          padding: 20,
                        }}
                      >
                        Drop tasks here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!filtered.length && (
              <div
                style={{ textAlign: "center", color: "#6b7280", padding: 40 }}
              >
                No tasks match your filters
              </div>
            )}
            {filtered.map((t) => (
              <TaskCard key={t.id} t={t} />
            ))}
          </div>
        )}
      </div>

      {/* Edit / New Task Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 700,
              color: "#e5e7eb",
            }}
          >
            {editTask ? "Edit Task" : "New Task"}
          </h2>
          {editTask && (
            <button
              onClick={() => {
                remove(editTask.id);
                setModalOpen(false);
              }}
              style={{
                padding: "4px 10px",
                borderRadius: 6,
                border: "1px solid #ef444440",
                background: "transparent",
                color: "#ef4444",
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <InputField
            label="Task Name *"
            value={form.name}
            onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            placeholder="e.g., FIN.INT.0003 - Exchange Rates Bloomberg"
          />
          <InputField
            label="Document Tag"
            value={form.tag}
            onChange={(v) => setForm((f) => ({ ...f, tag: v }))}
            placeholder="e.g., FIN.EXT.0014"
          />
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <SelectField
              label="Type"
              value={form.type}
              onChange={(v) => setForm((f) => ({ ...f, type: v }))}
              options={TASK_TYPES}
            />
            <SelectField
              label="Status"
              value={form.status}
              onChange={(v) => setForm((f) => ({ ...f, status: v }))}
              options={STATUSES}
            />
            <SelectField
              label="Priority"
              value={form.priority}
              onChange={(v) => setForm((f) => ({ ...f, priority: v }))}
              options={PRIORITIES}
            />
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <InputField
              label="Due Date"
              value={form.due}
              onChange={(v) => setForm((f) => ({ ...f, due: v }))}
              type="date"
            />
            <InputField
              label="Assignee"
              value={form.assignee}
              onChange={(v) => setForm((f) => ({ ...f, assignee: v }))}
            />
          </div>
          <InputField
            label="Notes / Dependencies"
            value={form.notes}
            onChange={(v) => setForm((f) => ({ ...f, notes: v }))}
            placeholder="Context, blockers, dependencies..."
            rows={3}
          />
          <div
            style={{
              display: "flex",
              gap: 8,
              justifyContent: "flex-end",
              marginTop: 4,
            }}
          >
            <button
              onClick={() => setModalOpen(false)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "1px solid #2a2a4a",
                background: "transparent",
                color: "#9ca3af",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={saveTask}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                opacity: form.name.trim() ? 1 : 0.5,
              }}
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
