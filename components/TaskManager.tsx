import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import type { Task } from "../utils/types";
import {
  fetchTasks,
  addTask,
  updateTask,
  deleteTask,
  clearError,
} from "../store/slices/taskSlice";

const priorities = ["High", "Medium", "Low"] as const;

export default function TaskManager() {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, loading, actionLoading, error } = useSelector((s: RootState) => s.tasks);

  // form state
  const [name, setName] = useState("");
  const [priority, setPriority] = useState<Task["priority"] | "">("");
  const [validation, setValidation] = useState<{ name?: string; priority?: string }>({});
  const [editingId, setEditingId] = useState<number | null>(null);

  // modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    dispatch(fetchTasks());
    // focus input on mount
    inputRef.current?.focus();
  }, [dispatch]);

  useEffect(() => {
    if (!actionLoading) {
      setValidation({});
    }
  }, [actionLoading]);

  // validate before add/update
  const validate = (currentId: number | null) => {
    const errs: { name?: string; priority?: string } = {};
    const trimmed = name.trim();
    if (!trimmed) {
      errs.name = "Tên công việc không được để trống";
    } else {
      const lower = trimmed.toLowerCase();
      const dup = tasks.some((t) => t.name.trim().toLowerCase() === lower && t.id !== currentId);
      if (dup) errs.name = "Tên công việc đã tồn tại";
    }
    if (!priority) errs.priority = "Phải chọn độ ưu tiên";
    setValidation(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddOrUpdate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    dispatch(clearError());
    const ok = validate(editingId);
    if (!ok) return;

    const payload = { name: name.trim(), priority: priority as Task["priority"] };

    if (editingId == null) {
      // add
      try {
        await dispatch(addTask(payload)).unwrap();
        setName("");
        setPriority("");
        inputRef.current?.focus();
      } catch (err) {
        // error handled via slice state.error
      }
    } else {
      try {
        await dispatch(updateTask({ id: editingId, ...payload })).unwrap();
        // exit edit mode
        setEditingId(null);
        setName("");
        setPriority("");
        inputRef.current?.focus();
      } catch (err) {
        // handled via slice
      }
    }
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setName(task.name);
    setPriority(task.priority);
    inputRef.current?.focus();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName("");
    setPriority("");
    setValidation({});
    dispatch(clearError());
    inputRef.current?.focus();
  };

  const confirmDelete = (id: number) => {
    setToDeleteId(id);
    setShowDeleteModal(true);
  };

  const performDelete = async () => {
    if (toDeleteId == null) return;
    try {
      await dispatch(deleteTask(toDeleteId)).unwrap();
      setShowDeleteModal(false);
      setToDeleteId(null);
    } catch (err) {
      // error in slice
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "24px auto", fontFamily: "Arial, sans-serif", padding: 16 }}>
      <h2 style={{ marginBottom: 8 }}>Quản lý công việc</h2>

      {/* Error */}
      {error && (
        <div style={{ background: "#ffe6e6", color: "#900", padding: 8, borderRadius: 6, marginBottom: 10 }}>
          Lỗi: {error}
          <button
            onClick={() => dispatch(clearError())}
            style={{ marginLeft: 12, cursor: "pointer", border: "none", background: "transparent" }}
          >
            ✖
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleAddOrUpdate} style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <input
            ref={inputRef}
            placeholder="Tên công việc"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={actionLoading}
            style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: validation.name ? "1px solid #e00" : "1px solid #ccc" }}
          />
          {validation.name && <div style={{ color: "#e00", marginTop: 6 }}>{validation.name}</div>}
        </div>

        <div style={{ width: 160 }}>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task["priority"])}
            disabled={actionLoading}
            style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: validation.priority ? "1px solid #e00" : "1px solid #ccc" }}
          >
            <option value="">-- Chọn độ ưu tiên --</option>
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {validation.priority && <div style={{ color: "#e00", marginTop: 6 }}>{validation.priority}</div>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <button
            type="submit"
            disabled={actionLoading}
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              border: "none",
              cursor: actionLoading ? "not-allowed" : "pointer",
              background: "#0b74de",
              color: "#fff",
            }}
          >
            {editingId == null ? (actionLoading ? "Thêm..." : "Thêm") : actionLoading ? "Cập nhật..." : "Cập nhật"}
          </button>

          {editingId != null && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={actionLoading}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid #ccc",
                background: "#fff",
                cursor: actionLoading ? "not-allowed" : "pointer",
              }}
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      {/* Loading state for fetching */}
      {loading ? (
        <div style={{ padding: 12 }}>Đang tải dữ liệu...</div>
      ) : tasks.length === 0 ? (
        <div style={{ padding: 12, color: "#666" }}>Chưa có công việc nào</div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tasks.map((t) => (
            <li
              key={t.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 12px",
                border: "1px solid #eee",
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontSize: 13, color: "#666" }}>Priority: {t.priority}</div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => startEdit(t)}
                  disabled={actionLoading}
                  title="Sửa"
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "1px solid #ccc",
                    background: "#fff",
                    cursor: actionLoading ? "not-allowed" : "pointer",
                  }}
                >
                  ✏️
                </button>

                <button
                  onClick={() => confirmDelete(t.id)}
                  disabled={actionLoading}
                  title="Xóa"
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "1px solid #f5c2c2",
                    background: "#fff0f0",
                    cursor: actionLoading ? "not-allowed" : "pointer",
                  }}
                >
                  🗑️
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Delete confirm modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.4)",
            zIndex: 9999,
          }}
        >
          <div style={{ background: "#fff", padding: 18, borderRadius: 8, width: 360 }}>
            <h3 style={{ marginTop: 0 }}>Xác nhận xóa</h3>
            <p>Bạn có chắc muốn xóa công việc này không?</p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setToDeleteId(null);
                }}
                disabled={actionLoading}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ccc", background: "#fff" }}
              >
                Hủy
              </button>
              <button
                onClick={performDelete}
                disabled={actionLoading}
                style={{
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "none",
                  background: "#e53e3e",
                  color: "#fff",
                }}
              >
                {actionLoading ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
