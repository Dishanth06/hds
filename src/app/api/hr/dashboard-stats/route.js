import { NextResponse } from 'next/server';

export async function GET() {
    // Simulating delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const stats = {
        total: {
            doctor: 45,
            nurse: 120,
            lab: 15,
            pharmacy: 8,
            inventory: 4,
            accounts: 3,
            management: 6,
            register: 5,
            "it & systems": 3,
            "security & transport": 12,
            "housekeeping & sanitation": 25,
            catering: 10
        },
        present: {
            doctor: 40,
            nurse: 110,
            lab: 14,
            pharmacy: 8,
            inventory: 4,
            accounts: 3,
            management: 5,
            register: 5,
            "it & systems": 3,
            "security & transport": 10,
            "housekeeping & sanitation": 20,
            catering: 9
        }
    };

    return NextResponse.json(stats);
}
