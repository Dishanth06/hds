"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiGet, apiPut } from "@/services/api";
import {
  ClipboardList,
  CheckCircle,
  Clock,
  Search,
  User,
  Activity,
  HeartPulse,
  Syringe,
  FileText
} from "lucide-react";

export default function NurseDashboard() {
  const router = useRouter();

  const [username, setUsername] = useState("Nurse");
  const [greeting, setGreeting] = useState("Welcome");
  const [isDark, setIsDark] = useState(false);
  const [avatar, setAvatar] = useState("");

  const [tasks, setTasks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);

  // Search
  const [search, setSearch] = useState("");

  // Vitals Update State
  const [vitalValue, setVitalValue] = useState("");
  const [comment, setComment] = useState("");
  const [updating, setUpdating] = useState(false);

  // Init
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const user = localStorage.getItem("username");

    if (!token || role !== "nurse") {
      router.push("/login");
      return;
    }

    setUsername(user || "Nurse");

    // Greeting
    const hr = new Date().getHours();
    setGreeting(hr < 12 ? "Good Morning" : hr < 17 ? "Good Afternoon" : "Good Evening");

    // Theme
    const stored = localStorage.getItem("theme_mode");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(stored === "dark" || (!stored && prefersDark));

    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await apiGet("/api/nurse/tasks");
      const list = data.data || [];
      setTasks(list);
      setFiltered(list);
    } catch (error) {
      console.log("Fetch error:", error);
    }
  };

  const handleSearch = (v) => {
    setSearch(v);

    // Status Filter shortcut via search box logic (or simple text search)
    // If v is "pending", "completed" etc, we can filter by that strictly if needed, but here simple includes
    if (!v.trim()) {
      setFiltered(tasks);
      return;
    }

    const q = v.toLowerCase();
    setFiltered(
      tasks.filter(
        (t) =>
          t.patient_id?.toLowerCase().includes(q) ||
          (t.patient_name || "").toLowerCase().includes(q) ||
          t.task_title?.toLowerCase().includes(q) ||
          t.status?.toLowerCase().includes(q)
      )
    );
  };

  const openTask = (task) => {
    setSelectedTask(task);
    if (task.updated_value?.includes("— Comment:")) {
      const [vital, com] = task.updated_value.split("— Comment:");
      setVitalValue(vital.trim());
      setComment(com.trim());
    } else {
      setVitalValue(task.updated_value || "");
      setComment("");
    }
  };

  const updateVitals = async () => {
    if (!vitalValue.trim()) return alert("Enter vitals value");

    const token = localStorage.getItem("token");
    const finalValue = comment.trim()
      ? `${vitalValue.trim()} — Comment: ${comment.trim()}`
      : vitalValue.trim();

    try {
      setUpdating(true);
      const res = await apiPut(
        `/api/nurse/update-task/${selectedTask.task_id}`,
        { updated_value: finalValue },
        token
      );

      if (res.success) {
        // Optimistic update
        const updatedList = tasks.map((t) =>
          t.task_id === selectedTask.task_id
            ? { ...t, updated_value: finalValue, status: "completed" }
            : t
        );
        setTasks(updatedList);
        setFiltered(updatedList); // Re-apply filter if needed, but simpler to just reset/updated

        setSelectedTask({
          ...selectedTask,
          updated_value: finalValue,
          status: "completed",
        });

        alert("Task updated successfully");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to update task");
    } finally {
      setUpdating(false);
    }
  };



  // Stats
  const totalTasks = tasks.length;
  const pendingCount = tasks.filter(t => (t.status || "").toLowerCase() === "pending").length;
  const completedCount = tasks.filter(t => (t.status || "").toLowerCase() === "completed").length;

  const renderStatusPill = (status) => {
    const s = (status || "").toLowerCase();
    let colorClass, icon;

    if (s === "completed") {
      colorClass = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
      icon = <CheckCircle size={12} className="mr-1" />;
    } else if (s === "in-progress") {
      colorClass = "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400";
      icon = <Activity size={12} className="mr-1" />;
    } else {
      colorClass = "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      icon = <Clock size={12} className="mr-1" />;
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
        {icon}
        {s.charAt(0).toUpperCase() + s.slice(1)}
      </span>
    );
  };

  return (
    <div className={`${isDark ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"} min-h-screen flex flex-col`}>

      <main
        className="flex-1 px-6 py-8"
        style={{
          backgroundImage: "url('/images/Bg-image.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* HEADER */}
        <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between mb-6 border border-white/20 gap-4 md:gap-0">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 w-full md:w-auto text-center sm:text-left">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-slate-200 dark:bg-slate-700 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-inner border border-slate-100">
              <HeartPulse className="w-8 h-8 md:w-10 md:h-10 text-rose-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Nurse Dashboard</p>
              <h2 className="text-xl md:text-3xl font-extrabold text-slate-800 dark:text-white">
                {greeting}, <span className="text-rose-500">{username}</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-300">
                Manage assigned patient tasks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto md:justify-end">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-600 dark:text-slate-200 hover:bg-slate-50 transition shadow-sm">
              <User size={18} /> Profile
            </button>

          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-800/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800 shadow-sm">
            <div className="relative z-10">
              <p className="text-blue-600 dark:text-blue-300 font-medium text-sm">Total Tasks</p>
              <h3 className="text-3xl font-extrabold text-blue-900 dark:text-white mt-1">{totalTasks}</h3>
            </div>
            <ClipboardList className="absolute right-4 bottom-4 text-blue-200 dark:text-blue-800/50 w-16 h-16" />
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/40 dark:to-amber-800/20 p-6 rounded-2xl border border-amber-100 dark:border-amber-800 shadow-sm">
            <div className="relative z-10">
              <p className="text-amber-600 dark:text-amber-300 font-medium text-sm">Pending</p>
              <h3 className="text-3xl font-extrabold text-amber-900 dark:text-white mt-1">{pendingCount}</h3>
            </div>
            <Clock className="absolute right-4 bottom-4 text-amber-200 dark:text-amber-800/50 w-16 h-16" />
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/40 dark:to-emerald-800/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800 shadow-sm">
            <div className="relative z-10">
              <p className="text-emerald-600 dark:text-emerald-300 font-medium text-sm">Completed</p>
              <h3 className="text-3xl font-extrabold text-emerald-900 dark:text-white mt-1">{completedCount}</h3>
            </div>
            <CheckCircle className="absolute right-4 bottom-4 text-emerald-200 dark:text-emerald-800/50 w-16 h-16" />
          </div>
        </div>

        {/* MAIN LAYOUT: List Left, Detail Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT: Task List */}
          <div className="col-span-1 lg:col-span-7 bg-white/95 dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 flex flex-col h-[600px]">
            {/* Header/Search */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-3">
                <ClipboardList className="text-rose-500" size={20} /> Tasks List
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
                  <ClipboardList size={40} className="mb-2 opacity-50" />
                  <p>No tasks found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filtered.map(task => {
                    const isActive = selectedTask && selectedTask.task_id === task.task_id;
                    return (
                      <div
                        key={task.task_id}
                        onClick={() => openTask(task)}
                        className={`
                                  group flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all
                                  ${isActive
                            ? "border-rose-500 bg-rose-50 dark:bg-rose-900/20"
                            : "border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-rose-200 dark:hover:border-rose-800"
                          }
                               `}
                      >
                        <div className={`p-2 rounded-full ${isActive ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                          <Syringe size={18} />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className={`text-sm font-semibold ${isActive ? 'text-rose-900 dark:text-rose-100' : 'text-slate-800 dark:text-slate-200'}`}>
                              {task.task_title}
                            </h4>
                            {renderStatusPill(task.status)}
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-xs text-slate-500">Patient: <span className="font-medium">{task.patient_name || task.patient_id}</span></p>
                            <span className="text-[10px] text-slate-400">Dr. {task.doctor_name || task.doctor_id}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Detail View */}
          <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white/95 dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 p-5 h-full flex flex-col">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                <FileText className="text-sky-500" size={20} />
                {selectedTask ? "Task Details" : "Select a Task"}
              </h3>

              {!selectedTask ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-sm opacity-60">
                  <Activity size={60} strokeWidth={1} className="mb-4" />
                  <p>Select a task from the list to update vitals</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  {/* Details */}
                  <div className="space-y-3 mb-6">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                        <p className="text-slate-500 uppercase">Patient ID</p>
                        <p className="font-mono text-slate-700 dark:text-slate-300 text-sm">{selectedTask.patient_id}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                        <p className="text-slate-500 uppercase">Doctor ID</p>
                        <p className="font-mono text-slate-700 dark:text-slate-300 text-sm">{selectedTask.doctor_id}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-800/30">
                      <p className="text-xs font-semibold text-rose-800 dark:text-rose-300 uppercase mb-1">Description</p>
                      <p className="text-sm text-rose-900 dark:text-rose-100 leading-relaxed">
                        {selectedTask.description || "No description provided."}
                      </p>
                    </div>

                    {(selectedTask.updated_value || selectedTask.status === 'completed') && (
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30">
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase mb-1">Current/Last Vitals</p>
                        <p className="text-sm text-emerald-900 dark:text-emerald-100 font-mono">
                          {selectedTask.updated_value || "Completed (No data)"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Form */}
                  <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-700">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Update Vitals</h4>
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="e.g. 120/80 mmHg"
                        value={vitalValue}
                        onChange={(e) => setVitalValue(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 transition"
                      />
                      <textarea
                        placeholder="Observation notes..."
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 transition resize-none"
                      ></textarea>

                      <button
                        onClick={updateVitals}
                        disabled={updating}
                        className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-lg shadow-rose-200 dark:shadow-rose-900/20 font-medium transition disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {updating ? "Saving..." : "Update & Complete Task"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
