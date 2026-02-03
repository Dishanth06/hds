import { NextResponse } from 'next/server';
import { authService } from '@/services/backend/authService';

export async function POST(request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: 'Email and password are required' },
                { status: 400 }
            );
        }

        const result = await authService.login(email, password);

        const response = NextResponse.json({
            success: true,
            token: result.token,
            user: result.user
        });

        // Set Cookie
        response.cookies.set({
            name: 'token',
            value: result.token,
            httpOnly: false, // Set to true in production for security, but middleware might need to access it if not using httpOnly? No, middleware can read httpOnly. 
            // Actually, keep it false if client needs to read it, but best practice is true.
            // For now let's set it to false just in case client logic relies on document.cookie, 
            // though AuthContext uses localStorage. 
            // Let's standardise on path '/' and maxAge.
            path: '/',
            maxAge: 60 * 60 * 24 // 1 day
        });

        return response;

    } catch (error) {
        console.error('Login Error:', error.message);
        return NextResponse.json(
            { success: false, message: error.message || 'Authentication failed' },
            { status: 401 }
        );
    }
}
