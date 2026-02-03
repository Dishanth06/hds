import { NextResponse } from 'next/server';
import { userService } from '@/services/backend/userService';

// Force dynamic since we are reading from "DB" that changes
export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const role = searchParams.get('role');
        const q = searchParams.get('q');

        const users = await userService.getAllUsers({ role, q });

        return NextResponse.json({ success: true, users });
    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch users" },
            { status: 500 }
        );
    }
}
