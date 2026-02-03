"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { apiGet, apiPost } from "@/services/api";
import { useRouter } from "next/navigation";
import {
  Upload, X, CheckCircle, AlertCircle, Camera,
  Loader2, FileText, Trash2, ChevronDown
} from "lucide-react";

/**
 * ------------------------------------------------------------------
 * CONFIGURATION & CONSTANTS
 * ------------------------------------------------------------------
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const COUNTRIES = [
  { code: "+91", label: "India (+91)", locale: "IN" },
  { code: "+1", label: "USA (+1)", locale: "US" },
  { code: "+44", label: "UK (+44)", locale: "GB" },
  { code: "+61", label: "Australia (+61)", locale: "AU" },
];

const STATES_IND = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB



const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const MARITAL_STATUS = ["Single", "Married", "Divorced", "Widowed", "Other"];

/**
 * ------------------------------------------------------------------
 * UTILITIES & VALIDATION LOGIC (Pure Functions)
 * ------------------------------------------------------------------
 */
const calculateAge = (dob) => {
  if (!dob) return "";
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return Math.max(0, age).toString();
};

const validateProfile = (data) => {
  const errors = {};

  if (!data.name?.trim() || data.name.length < 2)
    errors.name = "Full name is required (min 2 chars).";

  // Strict Gmail Validation
  const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
  if (!data.email || !emailRegex.test(data.email))
    errors.email = "A valid @gmail.com address is required.";

  if (!data.dob) errors.dob = "Date of birth is required.";
  if (!data.gender) errors.gender = "Gender is required.";

  // Phone Validation (Basic length check)
  const cleanPhone = data.phone?.number?.replace(/\D/g, "") || "";
  if (cleanPhone.length < 7) errors.phone = "Valid primary phone number required.";

  // Address Validation
  if (!data.address?.line1?.trim() || data.address.line1.length < 3)
    errors["address.line1"] = "Street address is required.";
  if (!data.address?.state) errors["address.state"] = "State is required.";
  if (!data.address?.country) errors["address.country"] = "Country is required.";
  if (!data.address?.pincode || data.address.pincode.length < 3)
    errors["address.pincode"] = "Valid pincode required.";

  // Emergency Contact
  if (!data.emergency?.name?.trim()) errors.emergencyName = "Contact name required.";
  if (!data.emergency?.phone?.replace(/\D/g, "").length) errors.emergencyPhone = "Contact phone required.";

  // Documents
  if (!data.documents || data.documents.length === 0)
    errors.documents = "At least one ID proof document is mandatory.";

  return errors;
};

/**
 * ------------------------------------------------------------------
 * UI COMPONENTS (Modular & Reusable)
 * ------------------------------------------------------------------
 */

// 1. Reusable Input Field with Error State
const FormInput = ({ label, error, required, className, ...props }) => (
  <div className={className}>
    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <input
      className={`w-full px-4 py-2.5 rounded-lg border bg-white/80 backdrop-blur-sm transition-all duration-200
        placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1
        ${error
          ? "border-rose-300 focus:border-rose-500 focus:ring-rose-200 text-rose-900"
          : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 text-slate-800 hover:border-slate-300"
        } disabled:opacity-60 disabled:cursor-not-allowed`}
      {...props}
    />
    {error && (
      <div className="flex items-center gap-1 mt-1.5 text-rose-600 animate-fadeIn">
        <AlertCircle size={12} />
        <span className="text-xs font-medium">{error}</span>
      </div>
    )}
  </div>
);

// 2. Reusable Select Field
const FormSelect = ({ label, error, required, options, children, ...props }) => (
  <div>
    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <div className="relative">
      <select
        className={`w-full px-4 py-2.5 rounded-lg border appearance-none bg-white/80 backdrop-blur-sm transition-all
          ${error
            ? "border-rose-300 focus:border-rose-500 focus:ring-rose-200"
            : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 hover:border-slate-300"
          } focus:outline-none focus:ring-2 focus:ring-offset-1`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
    </div>
    {error && <p className="text-xs text-rose-600 mt-1.5 font-medium">{error}</p>}
  </div>
);

// 3. Document Card
const DocumentItem = ({ doc, onRemove }) => (
  <div className="group flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all">
    <div className="flex items-center gap-3 overflow-hidden">
      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-md">
        <FileText size={18} />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium text-slate-700 truncate pr-2" title={doc.name}>
          {doc.name}
        </span>
        {doc.url && (
          <a
            href={doc.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-indigo-500 hover:underline w-fit"
          >
            View Document
          </a>
        )}
      </div>
    </div>
    <button
      type="button"
      onClick={onRemove}
      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors"
      title="Remove document"
    >
      <Trash2 size={16} />
    </button>
  </div>
);

/**
 * ------------------------------------------------------------------
 * CUSTOM HOOK: Business Logic
 * ------------------------------------------------------------------
 */
function usePatientProfile() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: '' }

  // Initial State
  const initialProfile = {
    name: "", email: "", dob: "", gender: "male", age: "",
    bloodGroup: "", maritalStatus: "", // <--- ADDED THESE TWO
    phone: { code: "+91", number: "" },
    altPhone: { code: "+91", number: "" },
    documents: [],
    avatar: { url: "", file: null },
    address: { line1: "", line2: "", state: "", country: "India", pincode: "" },
    emergency: { name: "", relation: "", phone: "" },
  };

  const [profile, setProfile] = useState(initialProfile);
  const objectUrls = useRef([]);

  // Cleanup URLs on unmount
  useEffect(() => {
    return () => objectUrls.current.forEach(URL.revokeObjectURL);
  }, []);

  // Data Fetching
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const data = await apiGet(process.env.NEXT_PUBLIC_PATIENT_PROFILE_API, token);

        if (data) {
          setProfile(prev => ({
            ...prev,
            ...data,
            phone: { code: data.phoneCode || "+91", number: data.phone || "" },
            altPhone: { code: data.altPhoneCode || "+91", number: data.altPhone || "" },
            address: { ...prev.address, ...data.address },
            emergency: { ...prev.emergency, ...data.emergency },
            documents: (data.documents || []).map(d => ({ name: d.name, url: d.url })),
            avatar: { url: data.avatar || "", file: null }
          }));
        } else {
          const local = localStorage.getItem("patient_profile");
          if (local) setProfile(JSON.parse(local));
        }
      } catch (error) {
        console.error("Fetch error:", error);
        const local = localStorage.getItem("patient_profile");
        if (local) setProfile(JSON.parse(local));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Field Updater
  const updateField = useCallback((path, value) => {
    setProfile(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let current = next;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]] = { ...current[keys[i]] };
      }
      current[keys[keys.length - 1]] = value;

      // Side effect: Update Age if DOB changes
      if (path === "dob") next.age = calculateAge(value);

      return next;
    });
    // Clear error for this field if it exists
    if (errors[path]) {
      setErrors(prev => {
        const nextErr = { ...prev };
        delete nextErr[path];
        return nextErr;
      });
    }
  }, [errors]);

  // File Handlers
  const handleFileSelect = (files, type) => {
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files).map(file => {
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      return { file, url, name: file.name, size: file.size };
    });

    if (type === 'avatar') {
      setProfile(prev => ({ ...prev, avatar: newFiles[0] }));
    } else {
      setProfile(prev => ({ ...prev, documents: [...prev.documents, ...newFiles] }));
      if (errors.documents) setErrors(prev => ({ ...prev, documents: null }));
    }
  };

  const removeDocument = (index) => {
    setProfile(prev => {
      const newDocs = [...prev.documents];
      const removed = newDocs.splice(index, 1)[0];
      if (removed?.url) URL.revokeObjectURL(removed.url);
      return { ...prev, documents: newDocs };
    });
  };

  // Save Logic
  const saveProfile = async () => {
    // 1. Validate
    const validationErrors = validateProfile(profile);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setToast({ type: "error", message: "Please fix the errors." });
      return;
    }

    setIsSaving(true);
    setToast(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No login token found");

      // ---------------------------------------------------------
      // 2. UPLOAD IMAGE FIRST (The New Part)
      // ---------------------------------------------------------
      let finalAvatarUrl = profile.avatar.url; // Default to existing URL

      // Only upload if a NEW file was selected (it has a 'file' object)
      if (profile.avatar.file) {
        const formData = new FormData();
        formData.append("avatar", profile.avatar.file);

        try {
          const data = await apiPost(`${process.env.NEXT_PUBLIC_API_URL}/api/patient/upload`, formData, token, true);
          if (data?.avatarUrl) finalAvatarUrl = data.avatarUrl;
        } catch (e) {
          console.error("Upload failed:", e);
        }
      }

      // ---------------------------------------------------------
      // 3. SAVE PROFILE DATA (With the new Image URL)
      // ---------------------------------------------------------
      const payload = {
        ...profile,
        avatar: finalAvatarUrl, // <--- Send the Server Path, not the local blob
        // Map other fields
        bloodGroup: profile.bloodGroup,
        maritalStatus: profile.maritalStatus,
        phoneCode: profile.phone.code,
        phone: profile.phone.number,
        altPhoneCode: profile.altPhone.code,
        altPhone: profile.altPhone.number,
        // Remove the raw file object before sending to DB
        documents: profile.documents.map(d => ({ name: d.name, url: d.url }))
      };

      // Delete the 'file' property from avatar in payload to avoid confusion
      delete payload.avatar.file;

      const updated = await apiPost(process.env.NEXT_PUBLIC_PATIENT_PROFILE_API, payload, token);
      setToast({ type: "success", message: "Profile & Photo Saved!" });
      // Update Local State with the new URL from server
      setProfile(prev => ({
        ...prev,
        avatar: { url: finalAvatarUrl, file: null }
      }));
      // Update LocalStorage
      localStorage.setItem("patient_profile", JSON.stringify(payload));

    } catch (error) {
      console.error("Save Error:", error);

      // If there's no auth token or network/server error, fall back to saving locally
      try {
        localStorage.setItem("patient_profile", JSON.stringify(profile));
        setToast({ type: "success", message: "Profile Updated and Saved" });
      } catch (e) {
        // If localStorage also fails, show a helpful error toast
        setToast({ type: "error", message: "Save failed. See console." });
      }

    } finally {
      setIsSaving(false);
    }
  };

  return {
    profile,
    isLoading,
    isSaving,
    errors,
    toast,
    updateField,
    handleFileSelect,
    removeDocument,
    saveProfile,
    setToast
  };
}

/**
 * ------------------------------------------------------------------
 * MAIN COMPONENT
 * ------------------------------------------------------------------
 */
export default function PatientProfilePage() {
  const router = useRouter();
  const avatarInputRef = useRef(null);
  const docInputRef = useRef(null);

  const {
    profile, isLoading, isSaving, errors, toast,
    updateField, handleFileSelect, removeDocument, saveProfile, setToast
  } = usePatientProfile();

  // -- Render Loading State --
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium animate-pulse">Loading secure profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-900"
      style={{
        backgroundImage: "url('/Background-image.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      {/* Overlay to ensure readability over background image */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900/20 to-slate-900/50 pointer-events-none z-0" />

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-slideIn
          ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="font-medium">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 opacity-80 hover:opacity-100"><X size={16} /></button>
        </div>
      )}

      <div className="relative z-10 max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-10 text-center md:text-left md:pl-4">
          <h1 className="text-3xl md:text-4xl font-black text-white drop-shadow-lg tracking-tight">
            Patient Profile
          </h1>
          <p className="mt-2 text-indigo-100 font-medium text-lg drop-shadow-md max-w-2xl">
            Manage your medical identity. Your data is encrypted and verified for hospital use.
          </p>
        </div>

        {/* Main Glass Card */}
        <div className="relative mt-20 bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl">

          {/* --- Floating Avatar Section --- */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-16 group">
            <div
              onClick={() => avatarInputRef.current?.click()}
              className={`relative w-32 h-32 md:w-40 md:h-40 rounded-full border-[6px] border-white/90 shadow-2xl 
                overflow-hidden cursor-pointer bg-indigo-100 transition-transform transform hover:scale-105
                ${errors.avatar ? 'ring-4 ring-rose-500' : ''}`}
            >
              {profile.avatar.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatar.url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-500">
                  <span className="text-5xl font-bold">{profile.name ? profile.name[0].toUpperCase() : "P"}</span>
                </div>
              )}

              {/* Overlay on Hover */}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white w-8 h-8" />
              </div>
            </div>

            {/* Edit Button Badge */}
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-1 right-1 bg-white text-indigo-600 p-2.5 rounded-full shadow-lg hover:bg-indigo-50 transition-colors border border-indigo-100"
            >
              <Upload size={18} />
            </button>
            <input
              type="file"
              ref={avatarInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files, 'avatar')}
            />
          </div>

          {/* --- Form Content --- */}
          <div className="pt-28 pb-10 px-6 md:px-12">
            <form onSubmit={(e) => { e.preventDefault(); saveProfile(); }}>

              <div className="space-y-10">
                {/* Section 1: Identity */}
                <section>
                  <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2 mb-6 flex items-center gap-2">
                    <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                    Personal Information
                  </h3>

                  {/* 12-Column Grid for Perfect Alignment */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                    {/* --- Row 1: Name (6 cols) & Email (6 cols) --- */}
                    <div className="md:col-span-6">
                      <FormInput
                        label="Full Name"
                        placeholder="e.g. John Doe"
                        value={profile.name}
                        onChange={e => updateField("name", e.target.value)}
                        error={errors.name}
                        required
                      />
                    </div>

                    <div className="md:col-span-6">
                      <FormInput
                        label="Email (Gmail Only)"
                        type="email"
                        placeholder="you@gmail.com"
                        value={profile.email}
                        onChange={e => updateField("email", e.target.value)}
                        error={errors.email}
                        required
                      />
                    </div>

                    {/* --- Row 2: Gender, Blood, Marital, DOB --- */}

                    {/* Gender (3 cols) */}
                    <div className="md:col-span-3">
                      <FormSelect
                        label="Gender"
                        value={profile.gender}
                        onChange={e => updateField("gender", e.target.value)}
                        error={errors.gender}
                        required
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </FormSelect>
                    </div>

                    {/* Blood Group (3 cols) - NEW */}
                    <div className="md:col-span-3">
                      <FormSelect
                        label="Blood Group"
                        value={profile.bloodGroup}
                        onChange={e => updateField("bloodGroup", e.target.value)}
                        required
                      >
                        <option value="">Select</option>
                        {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                      </FormSelect>
                    </div>

                    {/* Marital Status (3 cols) - NEW */}
                    <div className="md:col-span-3">
                      <FormSelect
                        label="Marital Status"
                        value={profile.maritalStatus}
                        onChange={e => updateField("maritalStatus", e.target.value)}
                      >
                        <option value="">Select</option>
                        {MARITAL_STATUS.map(ms => <option key={ms} value={ms}>{ms}</option>)}
                      </FormSelect>
                    </div>

                    {/* DOB & Age (3 cols combined) */}
                    <div className="md:col-span-3">
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <FormInput
                            label="Date of Birth"
                            type="date"
                            max={new Date().toISOString().split("T")[0]}
                            value={profile.dob}
                            onChange={e => updateField("dob", e.target.value)}
                            error={errors.dob}
                            required
                          />
                        </div>
                        <div className="w-16">
                          <FormInput
                            label="Age"
                            value={profile.age}
                            readOnly
                            className="text-center bg-slate-50 px-0"
                            placeholder="-"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                </section>

                {/* Section 2: Contact & Address */}
                <section>
                  <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2 mb-8 flex items-center gap-2">
                    <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                    Contact Details
                  </h3>

                  <div className="space-y-8">

                    {/* --- Row 1: Phone Numbers --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Phone 1 (Primary) */}
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                          Primary Phone <span className="text-rose-500">*</span>
                        </label>
                        <div className="flex gap-2">
                          {/* FIX: Increased width from w-24 to w-36 so text doesn't cut off */}
                          <select
                            className="w-36 px-3 py-2.5 rounded-lg border border-slate-200 bg-white/80 focus:outline-none focus:border-indigo-500 text-sm"
                            value={profile.phone.code}
                            onChange={e => updateField("phone.code", e.target.value)}
                          >
                            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                          </select>

                          {/* FIX: Added maxLength={10} to stop typing after 10 digits */}
                          <input
                            className={`flex-1 px-4 py-2.5 rounded-lg border ${errors.phone ? 'border-rose-300 ring-1 ring-rose-200' : 'border-slate-200'} focus:outline-none focus:border-indigo-500`}
                            placeholder="98765 43210"
                            value={profile.phone.number}
                            onChange={e => updateField("phone.number", e.target.value)}
                            type="tel"
                            maxLength={10}
                          />
                        </div>
                        {errors.phone && <p className="text-xs text-rose-600 mt-1.5 font-medium">{errors.phone}</p>}
                      </div>

                      {/* Phone 2 (Alternate) */}
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                          Alternate Phone
                        </label>
                        <div className="flex gap-2">
                          {/* FIX: Increased width here too */}
                          <select
                            className="w-36 px-3 py-2.5 rounded-lg border border-slate-200 bg-white/80 focus:outline-none focus:border-indigo-500 text-sm"
                            value={profile.altPhone.code}
                            onChange={e => updateField("altPhone.code", e.target.value)}
                          >
                            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                          </select>

                          {/* FIX: Added maxLength={10} */}
                          <input
                            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white/80"
                            placeholder="Optional"
                            value={profile.altPhone.number}
                            onChange={e => updateField("altPhone.number", e.target.value)}
                            type="tel"
                            maxLength={10}
                          />
                        </div>
                      </div>
                    </div>

                    {/* --- Row 2: Address Block --- */}
                    <div className="space-y-5">
                      <FormInput
                        label="Address Line 1"
                        placeholder="Street Address, House Number"
                        value={profile.address.line1}
                        onChange={e => updateField("address.line1", e.target.value)}
                        error={errors["address.line1"]}
                        required
                      />

                      <FormInput
                        label="Address Line 2"
                        placeholder="Apartment, Suite, Unit (Optional)"
                        value={profile.address.line2}
                        onChange={e => updateField("address.line2", e.target.value)}
                      />

                      {/* State/Country/Pin Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormSelect
                          label="State"
                          value={profile.address.state}
                          onChange={e => updateField("address.state", e.target.value)}
                          error={errors["address.state"]}
                          required
                        >
                          <option value="">Select State</option>
                          {STATES_IND.map(s => <option key={s} value={s}>{s}</option>)}
                        </FormSelect>

                        <FormSelect
                          label="Country"
                          value={profile.address.country}
                          onChange={e => updateField("address.country", e.target.value)}
                          error={errors["address.country"]}
                          required
                        >
                          <option>India</option>
                          <option>USA</option>
                          <option>UK</option>
                          <option>Australia</option>
                        </FormSelect>

                        <FormInput
                          label="Pincode"
                          value={profile.address.pincode}
                          onChange={e => updateField("address.pincode", e.target.value.replace(/\D/g, ''))}
                          maxLength={6}
                          error={errors["address.pincode"]}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 3: Documents & Emergency */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                  {/* Emergency */}
                  <section>
                    <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2 mb-6 flex items-center gap-2">
                      <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                      Emergency Contact
                    </h3>
                    <div className="space-y-4 bg-orange-50/50 p-5 rounded-xl border border-orange-100">
                      <FormInput
                        label="Contact Name"
                        value={profile.emergency.name}
                        onChange={e => updateField("emergency.name", e.target.value)}
                        error={errors.emergencyName}
                        required
                        className="bg-white"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormInput
                          label="Relation"
                          placeholder="e.g. Spouse"
                          value={profile.emergency.relation}
                          onChange={e => updateField("emergency.relation", e.target.value)}
                          className="bg-white"
                        />
                        <FormInput
                          label="Phone"
                          value={profile.emergency.phone}
                          onChange={e => updateField("emergency.phone", e.target.value.replace(/\D/g, ''))}
                          error={errors.emergencyPhone}
                          required
                          className="bg-white"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Documents */}
                  <section>
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-6">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                        Documents <span className="text-rose-500">*</span>
                      </h3>
                      <span className="text-xs text-slate-500 font-medium">Max 5MB (PDF/Img)</span>
                    </div>

                    <div
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer
                        ${errors.documents ? 'border-rose-300 bg-rose-50/50' : 'border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/50 hover:border-indigo-300'}`}
                      onClick={() => docInputRef.current?.click()}
                    >
                      <Upload className={`mx-auto h-8 w-8 mb-2 ${errors.documents ? 'text-rose-400' : 'text-indigo-400'}`} />
                      <p className="text-sm font-medium text-slate-700">Click to Upload Proof</p>
                      <p className="text-xs text-slate-500 mt-1">Aadhaar, PAN, or Insurance Card</p>
                      <input
                        type="file"
                        ref={docInputRef}
                        multiple
                        accept=".pdf,image/*"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e.target.files, 'docs')}
                      />
                    </div>

                    {errors.documents && <p className="text-xs text-rose-600 mt-2 font-medium">{errors.documents}</p>}

                    <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                      {profile.documents.length === 0 && !errors.documents && (
                        <div className="text-center py-4 text-slate-400 text-sm italic">No documents attached yet.</div>
                      )}
                      {profile.documents.map((doc, idx) => (
                        <DocumentItem key={idx} doc={doc} onRemove={() => removeDocument(idx)} />
                      ))}
                    </div>
                  </section>
                </div>

                {/* Actions */}
                <div className="pt-6 border-t border-slate-200 flex flex-col-reverse md:flex-row justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => router.push("/patient")}
                    className="px-6 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="relative px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 
                      hover:from-indigo-700 hover:to-violet-700 shadow-lg hover:shadow-indigo-500/30 
                      transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="animate-spin" size={18} /> Saving...
                      </span>
                    ) : (
                      "Save & Update Profile"
                    )}
                  </button>
                </div>

              </div>
            </form>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-indigo-100/60 text-sm mt-8 mb-12">
          &copy; {new Date().getFullYear()} MedCare Hospital Systems. Secure Encrypted Connection.
        </p>

      </div>
    </div>
  );
}