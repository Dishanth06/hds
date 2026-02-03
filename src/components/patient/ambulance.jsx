"use client";

import React from "react";
import { Truck } from "lucide-react";

const PatientAmbulancePage = () => {
  return (
    <div className="bg-slate-50 min-h-screen flex flex-col">

      {/* RIGHT MAIN CONTENT */}
      <main
        className="flex-1 px-6 py-8"
        style={{
          backgroundImage: "url('/images/Bg-image.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-4xl mx-auto">

          {/* HEADER */}
          <header className="mb-6">
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Truck className="text-red-600" />
              Book Ambulance
            </h2>
            <p className="text-slate-600">
              Request emergency or scheduled transport with live ETA tracking.
            </p>
          </header>

          {/* AMBULANCE FORM */}
          <section className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
            <form className="space-y-6">

              {/* Address Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Pickup Address
                  </label>
                  <input
                    className="p-3 border rounded-xl w-full focus:ring-2 focus:ring-red-400 outline-none"
                    placeholder="Enter pickup location"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Drop-Off (Hospital)
                  </label>
                  <input
                    className="p-3 border rounded-xl w-full focus:ring-2 focus:ring-red-400 outline-none"
                    placeholder="Enter hospital name/address"
                  />
                </div>
              </div>

              {/* Type / Time / Phone */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Ambulance Type
                  </label>
                  <select className="p-3 border rounded-xl w-full focus:ring-2 focus:ring-red-400 outline-none">
                    <option>Normal</option>
                    <option>Urgent</option>
                    <option>Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="time"
                    className="p-3 border rounded-xl w-full focus:ring-2 focus:ring-red-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Contact Phone
                  </label>
                  <input
                    className="p-3 border rounded-xl w-full focus:ring-2 focus:ring-red-400 outline-none"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>

              {/* Request Button */}
              <div className="flex justify-end">
                <button className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition">
                  Request Ambulance
                </button>
              </div>

            </form>
          </section>

          {/* INFO SECTION */}
          <section className="mt-8 bg-white p-6 rounded-2xl shadow">
            <h3 className="text-lg font-semibold mb-2">How it works</h3>
            <ul className="text-slate-600 space-y-2 list-disc list-inside">
              <li>Submit your pickup and hospital location.</li>
              <li>Nearest ambulance is assigned automatically.</li>
              <li>Track real-time ETA and driver details.</li>
              <li>Service available 24/7 for emergencies.</li>
            </ul>
          </section>

        </div>
      </main>
    </div>
  );
};

export default PatientAmbulancePage;
