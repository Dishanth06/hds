"use client";

import { useState, useEffect } from "react";
import { apiGet, apiPut } from "@/services/api";
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export default function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');

    // Simulate logged in doctor ID (In real app, get from Context/Token)
    const DOCTOR_ID = 'd1';

    useEffect(() => {
        fetchAppointments();
    }, [filter]);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const query = `role=doctor&userId=${DOCTOR_ID}${filter !== 'All' ? `&status=${filter}` : ''}`;
            const res = await apiGet(`/api/appointments?${query}`);
            if (res.success) {
                setAppointments(res.appointments);
            }
        } catch (error) {
            console.error("Failed to fetch appointments", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const res = await apiPut('/api/appointments', { id, status: newStatus });
            if (res.success) {
                // Optimistic update
                setAppointments(prev => prev.map(appt =>
                    appt._id === id ? { ...appt, status: newStatus } : appt
                ));
            }
        } catch (error) {
            console.error("Update failed", error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Scheduled': return 'text-green-600 bg-green-50 border-green-200';
            case 'Requested': return 'text-amber-600 bg-amber-50 border-amber-200';
            case 'Cancelled': return 'text-red-600 bg-red-50 border-red-200';
            case 'Completed': return 'text-blue-600 bg-blue-50 border-blue-200';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">My Appointments</h1>
                    <p className="text-gray-500">Manage your patient schedule</p>
                </div>
                <div className="flex gap-2">
                    {['All', 'Requested', 'Scheduled', 'Completed'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <div className="text-center py-20 text-gray-500">Loading schedule...</div>
                ) : appointments.length === 0 ? (
                    <div className="bg-white p-12 rounded-2xl text-center border border-dashed border-gray-300">
                        <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-bold text-gray-700">No Appointments</h3>
                        <p className="text-gray-500">You don't have any appointments matching this filter.</p>
                    </div>
                ) : (
                    appointments.map((appt) => (
                        <div key={appt._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">

                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                                    {appt.patientName?.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800">{appt.patientName}</h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1"><Calendar size={14} /> {appt.date}</span>
                                        <span className="flex items-center gap-1"><Clock size={14} /> {appt.time}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-2 bg-gray-50 inline-block px-3 py-1 rounded-lg">
                                        Reason: {appt.type} - {appt.notes}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getStatusColor(appt.status)}`}>
                                    {appt.status}
                                </span>

                                {appt.status === 'Requested' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleStatusUpdate(appt._id, 'Scheduled')}
                                            className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200" title="Approve"
                                        >
                                            <CheckCircle size={20} />
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                                            className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200" title="Decline"
                                        >
                                            <XCircle size={20} />
                                        </button>
                                    </div>
                                )}

                                {appt.status === 'Scheduled' && (
                                    <button
                                        onClick={() => handleStatusUpdate(appt._id, 'Completed')}
                                        className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700"
                                    >
                                        Mark Complete
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
