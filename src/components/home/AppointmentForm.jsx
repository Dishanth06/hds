'use client';
import { useState } from 'react';
import { Calendar, Clock, ChevronDown } from 'lucide-react';

const AppointmentForm = () => {
    return (
        <div className="bg-white rounded-[20px] p-8 shadow-xl w-full max-w-md mx-auto relative z-20">
            <h3 className="text-2xl font-bold text-[#1B2559] mb-6">Appointment Form</h3>

            <form className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                            Department <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <select className="w-full h-10 px-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 appearance-none focus:outline-none focus:border-[#0E82FD]">
                                <option>Select</option>
                                <option>Cardiology</option>
                                <option>Neurology</option>
                                <option>Orthopedics</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                            Services <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <select className="w-full h-10 px-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 appearance-none focus:outline-none focus:border-[#0E82FD]">
                                <option>Select</option>
                                <option>Checkup</option>
                                <option>Surgery</option>
                                <option>Consultation</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                        Doctors <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <select className="w-full h-10 px-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 appearance-none focus:outline-none focus:border-[#0E82FD]">
                            <option>Select</option>
                            <option>Dr. Michael Thompson</option>
                            <option>Dr. Sarah Johnson</option>
                            <option>Dr. Avan Davis</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                            Date <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="25 Mar 2025"
                                className="w-full h-10 pl-4 pr-10 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 focus:outline-none focus:border-[#0E82FD]"
                            />
                            <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                            Time <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="-- : -- --"
                                className="w-full h-10 pl-4 pr-10 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 focus:outline-none focus:border-[#0E82FD]"
                            />
                            <Clock className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1B2559] flex items-center gap-1">
                        Comments <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        rows="3"
                        placeholder="Description"
                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 focus:outline-none focus:border-[#0E82FD} resize-none"
                    ></textarea>
                </div>

                <button
                    type="submit"
                    className="w-full py-3 bg-black text-white font-bold rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Book an Appointment
                </button>
            </form>
        </div>
    );
};

export default AppointmentForm;
