"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/services/api";
import {
  Calendar,
  TestTube,
  ShoppingCart,
  FileText,
  FilePlus,
  Truck,
  ShieldCheck,
  Bell,
  Sun,
  Moon,
  User,
} from "lucide-react";

import axios from "axios";
import dynamic from "next/dynamic";

const PatientDashboardPage = () => {
  // profile state
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [greeting, setGreeting] = useState("Welcome");
  const [fullProfile, setFullProfile] = useState(null);

  // theme
  const [isDark, setIsDark] = useState(false);

  // appointments
  const [upcomingAppointment, setUpcomingAppointment] = useState(null);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [loadingAppt, setLoadingAppt] = useState(true);

  // dummy vitals (keep these or fetch them if you have an API)
  const vitals = {
    bloodPressure: "118/76 mmHg",
    heartRate: "78 bpm",
    temperature: "36.6 °C",
    spo2: "98 %",
    respRate: "16 rpm",
    weight: "72 kg",
  };

  // Helper: Truncate Name
  function formatName(name) {
    if (!name) return "Patient";
    return name.length > 15 ? name.substring(0, 15) + "..." : name;
  }

  useEffect(() => {
    // 1. Time-based Greeting
    const hr = new Date().getHours();
    setGreeting(hr < 12 ? "Good Morning" : hr < 17 ? "Good Afternoon" : "Good Evening");

    // 2. Theme
    const stored = localStorage.getItem("theme_mode");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(stored === "dark" || (!stored && prefersDark));

    // 3. Load Real Profile Data (LocalStorage + API Fallback)
    async function loadProfile() {
      let profileData = null;

      // Try LocalStorage first (Immediate UI update)
      try {
        const local = localStorage.getItem("patient_profile");
        if (local) {
          profileData = JSON.parse(local);
          setFullProfile(profileData);
          setUsername(profileData.name || "");
          // Handle complex avatar object or string string
          const avUrl = profileData.avatar?.url || profileData.avatar || "";
          setAvatar(avUrl);
        }
      } catch (e) { console.error(e); }

      // (Optional) Refresh from API in background - always update UI with latest
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const apiData = await apiGet(process.env.NEXT_PUBLIC_PATIENT_PROFILE_API, token);

          // Map backend snake_case fields to frontend shape for consistency
          const mapped = {
            patient_id: apiData?.patient_id || apiData?.patientId || apiData?.id || "",
            name: apiData?.name || apiData?.full_name || apiData?.email || "",
            email: apiData?.email || "",
            dob: apiData?.dob ? (apiData.dob.split ? apiData.dob.split("T")[0] : apiData.dob) : "",
            gender: apiData?.gender || "",
            bloodGroup: apiData?.blood_group || apiData?.bloodGroup || "",
            maritalStatus: apiData?.marital_status || apiData?.maritalStatus || "",
            phone: apiData?.phone || "",
            phoneCode: apiData?.phone_code || apiData?.phoneCode || "+91",
            altPhone: apiData?.alt_phone || apiData?.altPhone || "",
            altPhoneCode: apiData?.alt_phone_code || apiData?.altPhoneCode || "+91",
            address: {
              line1: apiData?.address_line1 || (apiData?.address && apiData.address.line1) || "",
              line2: apiData?.address_line2 || (apiData?.address && apiData.address.line2) || "",
              state: apiData?.state || (apiData?.address && apiData.address.state) || "",
              country: apiData?.country || (apiData?.address && apiData.address.country) || "",
              pincode: apiData?.pincode || (apiData?.address && apiData.address.pincode) || "",
            },
            emergency: {
              name: apiData?.emergency_name || (apiData?.emergency && apiData.emergency.name) || "",
              relation: apiData?.emergency_relation || (apiData?.emergency && apiData.emergency.relation) || "",
              phone: apiData?.emergency_phone || (apiData?.emergency && apiData.emergency.phone) || "",
            },
            documents: Array.isArray(apiData?.documents_json)
              ? apiData.documents_json
              : apiData?.documents || [],
            avatar: apiData?.avatar_url || apiData?.avatar || apiData?.avatarUrl || "",
          };

          // Update profile state from API (mapped)
          setFullProfile(mapped);
          setUsername(mapped.name || mapped.email || username || "");
          const avUrl = mapped.avatar || "";
          setAvatar(avUrl);
          // persist to localStorage for faster next load
          try { localStorage.setItem("patient_profile", JSON.stringify(mapped)); } catch (e) { }
        }
      } catch (e) { console.error("Profile fetch error:", e); }
    }
    loadProfile();
  }, []);

  // load appointments
  useEffect(() => {
    async function load() {
      try {
        setLoadingAppt(true);

        const token = localStorage.getItem("token");

        // apiGet already returns parsed JSON
        // Assuming this env var exists or will fail gracefully
        const apiEndpoint = process.env.NEXT_PUBLIC_PATIENT_APPOINTMENTS_API;
        if (!apiEndpoint) throw new Error("API endpoint missing");

        const data = await apiGet(
          apiEndpoint,
          token
        );

        const list = Array.isArray(data)
          ? data
          : data.appointments || [];

        const today = new Date().toISOString().split("T")[0];

        const upcoming = list
          .filter((a) => {
            if (!a.date) return false;
            const d = a.date.split("T")[0];
            return d >= today && a.status !== "cancelled";
          })
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        setUpcomingCount(upcoming.length);
        setUpcomingAppointment(upcoming[0] || null);

      } catch (error) {
        // console.error("Failed to load appointments:", error);
        setUpcomingCount(0);
        setUpcomingAppointment(null);
      } finally {
        setLoadingAppt(false);
      }
    }

    load();
  }, []);


  // cards
  // Unified card style: neutral card with a colored left accent strip + colored icon background
  const cards = [
    { id: "appointments", title: "All Appointments", icon: Calendar, href: "/patient/appointments", desc: "Upcoming & past appointments", accentStrip: "bg-sky-500 dark:bg-sky-400", iconBg: "bg-sky-100 dark:bg-sky-700 text-sky-600" },
    { id: "bills", title: "Bills & Transactions", icon: FileText, href: "/patient/bills", desc: "Invoices & receipts", accentStrip: "bg-emerald-500 dark:bg-emerald-400", iconBg: "bg-emerald-100 dark:bg-emerald-700 text-emerald-600" },
    { id: "lab", title: "Lab Reports", icon: TestTube, href: "/patient/lab", desc: "View test results", accentStrip: "bg-violet-500 dark:bg-violet-400", iconBg: "bg-violet-100 dark:bg-violet-700 text-violet-600" },
    { id: "pharmacy", title: "Pharmacy Orders", icon: ShoppingCart, href: "/patient/pharmacy", desc: "Order medicines", accentStrip: "bg-amber-500 dark:bg-amber-400", iconBg: "bg-amber-100 dark:bg-amber-700 text-amber-600" },
    { id: "insurance", title: "Insurance Claims", icon: ShieldCheck, href: "/patient/insurance", desc: "Submit & track claims", accentStrip: "bg-rose-500 dark:bg-rose-400", iconBg: "bg-rose-100 dark:bg-rose-700 text-rose-600" },
    { id: "ambulance", title: "Book Ambulance", icon: Truck, href: "/patient/ambulance", desc: "24/7 emergency service", accentStrip: "bg-red-500 dark:bg-red-400", iconBg: "bg-red-100 dark:bg-red-700 text-red-600" },
    { id: "documents", title: "Documents Vault", icon: FilePlus, href: "/patient/records", desc: "Medical & scanned docs", accentStrip: "bg-slate-500 dark:bg-slate-400", iconBg: "bg-slate-100 dark:bg-slate-700 text-slate-600" },
  ];

  return (
    <div className={`w-full ${isDark ? "text-slate-100" : "text-slate-900"}`}>

      {/* HEADER */}
      <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between mb-6 border border-white/20 gap-4 md:gap-0">

        {/* Left side */}
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 w-full md:w-auto text-center sm:text-left">
          {/* AVATAR BOX */}
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-slate-200 dark:bg-slate-700 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-inner border border-slate-100">
            {avatar ? (
              <img
                // FIX: Check if it's a full URL (http) or relative path (/uploads)
                src={
                  avatar.startsWith("http")
                    ? avatar
                    : `${process.env.NEXT_PUBLIC_API_BASE_URL}${avatar}`
                }
                className="w-full h-full object-cover"
                alt="Profile"
                onError={(e) => { e.target.style.display = 'none'; }} // Hide if broken
              />
            ) : (
              <span className="text-3xl font-bold text-slate-400">
                {username ? username.charAt(0).toUpperCase() : "P"}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              Patient ID: <span className="text-sky-500 font-semibold">#{fullProfile?.patient_id || fullProfile?.patientId || "--"}</span>
            </p>

            <h2 className="text-xl md:text-3xl font-extrabold text-slate-800 dark:text-white">
              {greeting}, <span className="text-sky-500" title={username}>{formatName(username)}</span>
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-300">
              Welcome back — your dashboard
            </p>
          </div>
        </div>

        {/* Right Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto md:justify-end">
          <Link href="/patient/profile" className="flex-1 sm:flex-none">
            <button className="w-full sm:w-auto p-3 bg-white dark:bg-slate-700 border rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition min-w-[100px]">
              <User size={18} /> <span className="inline">Profile</span>
            </button>
          </Link>



          <Link href="/patient/appointments/book" className="w-full sm:w-auto mt-2 sm:mt-0">
            <button className="w-full px-5 py-3 bg-sky-600 text-white rounded-xl shadow-lg shadow-sky-200 hover:bg-sky-700 transition font-medium">
              Book Appointment
            </button>
          </Link>
        </div>
      </div>

      {/* ABOUT + VITALS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ABOUT (compact) - smaller column on large screens */}
        <div className="col-span-1 bg-white/90 dark:bg-slate-800 rounded-2xl p-5 shadow-xl border border-white/10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">About <span>🩺</span></h3>
            <Link href="/patient/profile" className="text-xs text-sky-500 hover:underline">Edit</Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">🎂 DOB</p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {fullProfile?.dob ? new Date(fullProfile.dob).toLocaleDateString() : "--"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">⚧ Gender</p>
              <p className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                {fullProfile?.gender || "--"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">🩸 Blood Group</p>
              <p className="font-medium text-rose-600">
                {fullProfile?.bloodGroup || "--"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">💍 Status</p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {fullProfile?.maritalStatus || "--"}
              </p>
            </div>



            <div className="col-span-2 border-t pt-2 mt-1">
              <p className="text-xs text-slate-500 uppercase tracking-wide">🚨 Emergency</p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {fullProfile?.emergency?.name || "--"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {fullProfile?.emergency?.phone || ""}
              </p>
            </div>
          </div>
        </div>

        {/* VITAL SIGNS (wider) */}
        <div className="col-span-2 bg-white/90 dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-white/10">
          <h3 className="text-xl font-semibold mb-4">
            Vital Signs <span>❤️‍🩹</span>
          </h3>

          <div className="grid grid-cols-3 gap-4">
            {Object.entries(vitals).map(([key, value]) => (
              <div key={key} className="p-4 bg-sky-50 dark:bg-slate-700 rounded-xl">
                <p className="text-xs text-slate-600 dark:text-slate-300 capitalize">
                  {key.replace(/([A-Z])/g, " $1")}
                </p>
                <p className="font-semibold text-lg">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-6 md:mt-8">
        <div className="rounded-xl p-5 shadow-xl bg-gradient-to-r from-sky-50 to-sky-100 dark:from-sky-800 dark:to-sky-700">
          <p className="text-xs text-slate-500">Upcoming Appointments ({upcomingCount})</p>
          {loadingAppt ? (
            <p className="mt-2 text-sm">Loading...</p>
          ) : upcomingAppointment ? (
            <div className="mt-2">
              <p className="font-bold">
                {new Date(upcomingAppointment.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              <p className="text-sm text-slate-500">Doctor: {upcomingAppointment.doctor_name || upcomingAppointment.doctor?.name || upcomingAppointment.doctor?.username || "--"}</p>
            </div>
          ) : (
            <p className="mt-2 text-sm">No upcoming appointments</p>
          )}
        </div>

        <div className="rounded-xl p-5 shadow-xl bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-800 dark:to-amber-700">
          <p className="text-xs text-slate-500">Pending Lab Reports</p>
          <p className="mt-2 font-bold">0 pending</p>
        </div>

        <div className="rounded-xl p-5 shadow-xl bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-800 dark:to-emerald-700">
          <p className="text-xs text-slate-500">Active Claims</p>
          <p className="mt-2 font-bold">No active claims</p>
        </div>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 pb-10">
        {cards.map((c) => (
          <Link key={c.id} href={c.href} className="block">
            <div className="flex rounded-2xl shadow-xl hover:-translate-y-1 transition border border-white/10 overflow-hidden">
              <div className={`${c.accentStrip} w-2`} />
              <div className="flex-1 p-6 bg-white/95 dark:bg-slate-800">
                <div className="flex items-start gap-4">
                  <div className={`${c.iconBg} p-3 rounded-xl`}>
                    <c.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{c.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{c.desc}</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between text-sky-600">
                  <span className="text-xs">Go to</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
export default PatientDashboardPage;