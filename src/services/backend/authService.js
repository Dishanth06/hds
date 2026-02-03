import db from '@/lib/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '@/config/env';

const USERS = db.collection('users');
const JWT_SECRET = config.auth.secret;

export const authService = {
    async login(email, password) {
        // 1. Check if user exists (Mock DB)
        // Note: For existing dummy system support, we might need to seed the DB first.
        // Or we check against ENV dummy creds if DB user not found (Hybrid approach for migration).

        let user = await USERS.findOne({ email });

        // Fallback to dummy creds if not in DB (Migration Path)
        if (!user) {
            const dummyUser = this._checkDummyCreds(email, password);
            if (dummyUser) {
                // Migrate them to DB effectively on first login? Or just return token.
                // Let's just return token for now to keep it simple, but ideally we create them in DB.
                // Let's auto-create them in DB so RBAC works later.
                user = await USERS.create({
                    email: dummyUser.email,
                    password: await bcrypt.hash(password, 10),
                    role: dummyUser.role,
                    name: dummyUser.name
                });
            }
        }

        if (!user) {
            throw new Error('Invalid credentials');
        }

        // 2. Verify Password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }

        // 3. Generate Token
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        const { password: _, ...userWithoutPassword } = user;
        return { user: userWithoutPassword, token };
    },

    async register(userData) {
        const { email, password, name, role } = userData;

        const existing = await USERS.findOne({ email });
        if (existing) {
            throw new Error('User already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await USERS.create({
            email,
            password: hashedPassword,
            name,
            role: role || 'patient', // Default to patient
            profile: {}
        });

        const { password: _, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    },

    _checkDummyCreds(email, password) {
        // Helper to check against the old ENV based system
        const creds = config.dummyCredentials;
        for (const [role, cred] of Object.entries(creds)) {
            if (cred.email === email && cred.password === password) {
                return {
                    email,
                    role: role, // 'patient', 'doctor', etc.
                    name: role.charAt(0).toUpperCase() + role.slice(1) // Capitalize
                };
            }
        }
        return null;
    }
};
