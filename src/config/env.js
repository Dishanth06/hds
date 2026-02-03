const getEnv = (key, defaultValue) => {
    const value = process.env[key] || defaultValue;
    if (value === undefined) {
        throw new Error(`Environment variable ${key} is missing`);
    }
    return value;
};

export const config = {
    app: {
        env: getEnv('NODE_ENV', 'development'),
        url: getEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
    },
    api: {
        baseUrl: getEnv('NEXT_PUBLIC_API_BASE_URL', ''),
        timeout: 10000,
    },
    endpoints: {
        patient: {
            profile: getEnv('NEXT_PUBLIC_PATIENT_PROFILE_API', '/api/patient/profile'),
            appointments: getEnv('NEXT_PUBLIC_PATIENT_APPOINTMENTS_API', '/api/patient/appointments'),
        },
        doctor: {
            appointments: getEnv('NEXT_PUBLIC_DOCTOR_APPOINTMENTS_API', '/api/appointments/doctor'),
        },
        // ... add others as needed
    },
    auth: {
        secret: getEnv('JWT_SECRET', 'super-secret-key-hds-2025'), // Fallback for dev only
    },
    roles: {
        ADMIN: 'admin',
        DOCTOR: 'doctor',
        PATIENT: 'patient',
        NURSE: 'nurse',
        LAB: 'lab',
        REGISTER: 'register',
    },
    dummyCredentials: {
        patient: {
            email: getEnv('NEXT_PUBLIC_DUMMY_PATIENT_EMAIL', 'patient@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_PATIENT_PASSWORD', 'patient123'),
        },
        doctor: {
            email: getEnv('NEXT_PUBLIC_DUMMY_DOCTOR_EMAIL', 'doctor@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_DOCTOR_PASSWORD', 'doctor123'),
        },
        nurse: {
            email: getEnv('NEXT_PUBLIC_DUMMY_NURSE_EMAIL', 'nurse@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_NURSE_PASSWORD', 'nurse123'),
        },
        lab: {
            email: getEnv('NEXT_PUBLIC_DUMMY_LAB_EMAIL', 'lab@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_LAB_PASSWORD', 'lab123'),
        },
        register: {
            email: getEnv('NEXT_PUBLIC_DUMMY_REGISTER_EMAIL', 'register@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_REGISTER_PASSWORD', 'register123'),
        },
        pharmacy: {
            email: getEnv('NEXT_PUBLIC_DUMMY_PHARMACY_EMAIL', 'pharmacy@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_PHARMACY_PASSWORD', 'pharmacy123'),
        },
        inventory: {
            email: getEnv('NEXT_PUBLIC_DUMMY_INVENTORY_EMAIL', 'inventory@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_INVENTORY_PASSWORD', 'inventory123'),
        },
        admin: {
            email: getEnv('NEXT_PUBLIC_DUMMY_ADMIN_EMAIL', 'admin@hds.com'),
            password: getEnv('NEXT_PUBLIC_DUMMY_ADMIN_PASSWORD', 'admin123'),
        },
    }
};

export default config;
