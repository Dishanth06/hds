import { NextResponse } from 'next/server';
import { userService } from '@/services/backend/userService';

export async function POST(request) {
    try {
        const body = await request.json();

        // Basic Validation
        if (!body.email || !body.password || !body.name || !body.role) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields' },
                { status: 400 }
            );
        }

        const newUser = await userService.createUser(body);

        return NextResponse.json({
            success: true,
            message: 'User created successfully',
            user: newUser
        });
    } catch (error) {
        console.error("Create User Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || 'Failed to create user' },
            { status: 500 }
        );
    }
}
