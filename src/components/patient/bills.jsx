"use client";

import React from "react";

const PatientBillsPage = () => {
  const invoices = [
    { id: 501, date: "2025-11-05", amount: 1200, status: "Paid" },
    { id: 502, date: "2025-11-18", amount: 800, status: "Unpaid" },
  ];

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
        <div className="max-w-6xl mx-auto">

          {/* HEADER */}
          <header className="mb-6">
            <h2 className="text-3xl font-extrabold text-slate-900">
              My Bills
            </h2>
            <p className="text-slate-500">
              View invoices, pay online, and download receipts.
            </p>
          </header>

          {/* BILL LIST */}
          <section className="bg-white rounded-2xl shadow-xl p-6 border border-slate-100">
            <h4 className="font-semibold mb-4">Invoices</h4>

            <div className="space-y-3">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 border rounded-xl flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">
                      Invoice #{inv.id}
                    </div>
                    <div className="text-sm text-slate-500">
                      {inv.date}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-slate-800">
                      ₹{inv.amount}
                    </div>

                    <div
                      className={`text-sm font-semibold ${inv.status === "Paid"
                          ? "text-emerald-600"
                          : "text-red-600"
                        }`}
                    >
                      {inv.status}
                    </div>

                    {inv.status === "Unpaid" && (
                      <button className="mt-2 px-4 py-1.5 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700 transition">
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
};

export default PatientBillsPage;
