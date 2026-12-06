
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} from "../services/todoService";

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [todos, setTodos] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");

  const loadTodos = useCallback(async () => {
    try {
      setError("");
      const response = await getTodos(token);
      setTodos(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleCreate = async (e) => {
    e.preventDefault();

    if (content.trim().length < 5) {
      setError("Task must contain at least 5 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await createTodo(
        { content: content.trim(), is_completed: false },
        token
      );

      setContent("");
      await loadTodos();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (todo) => {
    try {
      setError("");

      await updateTodo(
        todo.id,
        {
          content: todo.content,
          is_completed: !todo.is_completed,
        },
        token
      );

      await loadTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (todo) => {
    setEditingId(todo.id);
    setEditContent(todo.content);
    setError("");
  };

  const handleUpdate = async (id) => {
    if (editContent.trim().length < 5) {
      setError("Task must contain at least 5 characters.");
      return;
    }

    try {
      setError("");

      const todo = todos.find((item) => item.id === id);

      await updateTodo(
        id,
        {
          content: editContent.trim(),
          is_completed: todo.is_completed,
        },
        token
      );

      setEditingId(null);
      setEditContent("");
      await loadTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      setError("");
      await deleteTodo(id, token);
      await loadTodos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const completedCount = todos.filter(
    (todo) => todo.is_completed
  ).length;

  const pendingCount = todos.length - completedCount;

  const filteredTodos = todos.filter((todo) => {
    if (filter === "pending") return !todo.is_completed;
    if (filter === "completed") return todo.is_completed;
    return true;
  });

  const firstName = user?.name?.split(" ")[0] || "there";
  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-17 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              T
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight">
                TaskFlow
              </h1>
              <p className="text-[11px] text-slate-500">
                Personal workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                {initial}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="max-w-40 truncate text-xs text-slate-500">
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-11">
        {/* Welcome */}
        <section className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
            Your workspace
          </p>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {firstName}.
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Keep things organized and make progress on what matters.
          </p>
        </section>

        {/* Stats */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total tasks"
            value={todos.length}
            description="Tasks in your workspace"
          />

          <StatCard
            label="Pending"
            value={pendingCount}
            description="Tasks waiting to be done"
            color="text-amber-600"
          />

          <StatCard
            label="Completed"
            value={completedCount}
            description="Tasks you've finished"
            color="text-emerald-600"
          />
        </section>

        {/* Task Workspace */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">My tasks</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your everyday tasks in one place.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {todos.length} {todos.length === 1 ? "task" : "tasks"}
              </span>
            </div>

            {/* Create Task */}
            <form
              onSubmit={handleCreate}
              className="mt-5 flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What needs to be done?"
                maxLength={500}
                className="h-11 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="h-11 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Adding..." : "+ Add task"}
              </button>
            </form>

            {error && (
              <div className="mt-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-5 border-b border-slate-100 px-5 sm:px-7">
            {["all", "pending", "completed"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`relative py-4 text-sm font-medium capitalize transition ${
                  filter === item
                    ? "text-blue-600"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {item}

                {filter === item && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-blue-600" />
                )}
              </button>
            ))}
          </div>

          {/* Task List */}
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="px-6 py-16 text-center text-sm text-slate-500">
                Loading your tasks...
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500">
                  {filter === "completed" ? "✓" : "＋"}
                </div>

                <h4 className="text-sm font-semibold text-slate-800">
                  {filter === "all"
                    ? "No tasks yet"
                    : `No ${filter} tasks`}
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  {filter === "all"
                    ? "Add your first task to get started."
                    : "Your tasks will appear here."}
                </p>
              </div>
            ) : (
              filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50 sm:px-7"
                >
                  <button
                    onClick={() => handleToggle(todo)}
                    aria-label="Toggle task completion"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      todo.is_completed
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 hover:border-blue-500"
                    }`}
                  >
                    {todo.is_completed && (
                      <span className="text-xs">✓</span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    {editingId === todo.id ? (
                      <input
                        autoFocus
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleUpdate(todo.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-full rounded-md border border-blue-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    ) : (
                      <p
                        className={`wrap-break-word text-sm font-medium ${
                          todo.is_completed
                            ? "text-slate-400 line-through"
                            : "text-slate-700"
                        }`}
                      >
                        {todo.content}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-slate-400">
                      {todo.is_completed ? "Completed" : "Pending"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {editingId === todo.id ? (
                      <>
                        <button
                          onClick={() => handleUpdate(todo.id)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs font-medium text-slate-500 hover:text-slate-800"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(todo)}
                          className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(todo.id)}
                          className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {!loading && todos.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-7">
              <p className="text-xs text-slate-500">
                {completedCount} of {todos.length} tasks completed
              </p>
            </div>
          )}
        </section>

        <footer className="mt-7 text-center text-xs text-slate-400">
          TaskFlow · Stay focused, get things done.
        </footer>
      </main>
    </div>
  );
}

function StatCard({ label, value, description, color = "text-slate-900" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>

      <p className={`mt-3 text-3xl font-bold tracking-tight ${color}`}>
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}
