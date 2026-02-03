import db from '@/lib/db';

const APPOINTMENTS = db.collection('appointments');

// Seed some data if empty
const seedAppointments = async () => {
    const all = await APPOINTMENTS.find({});
    if (all.length === 0) {
        const demoAppointments = [
            {
                patientId: 'p1',
                patientName: 'John Doe',
                doctorId: 'd1',
                doctorName: 'Dr. Smith',
                date: new Date().toISOString().split('T')[0],
                time: '10:00 AM',
                status: 'Scheduled',
                type: 'General Checkup',
                notes: 'Regular checkup'
            },
            {
                patientId: 'p2',
                patientName: 'Alice Johnson',
                doctorId: 'd1',
                doctorName: 'Dr. Smith',
                date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
                time: '11:00 AM',
                status: 'Requested',
                type: 'Consultation',
                notes: 'Headache'
            }
        ];

        for (const appt of demoAppointments) {
            await APPOINTMENTS.create(appt);
        }
    }
}
seedAppointments();

export const appointmentService = {
    async getAppointments(query = {}) {
        const { role, userId, status, date } = query;
        let appointments = await APPOINTMENTS.find({});

        // Filter by Role & ID
        if (role === 'doctor') {
            appointments = appointments.filter(a => a.doctorId === userId);
        } else if (role === 'patient') {
            appointments = appointments.filter(a => a.patientId === userId);
        }

        if (status && status !== 'All') {
            appointments = appointments.filter(a => a.status === status);
        }

        if (date) {
            appointments = appointments.filter(a => a.date === date);
        }

        return appointments.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    async createAppointment(data) {
        // Validation could go here
        return await APPOINTMENTS.create({
            ...data,
            status: 'Requested', // Default status
            createdAt: new Date().toISOString()
        });
    },

    async updateStatus(id, status) {
        return await APPOINTMENTS.update({ _id: id }, { status });
    }
};
