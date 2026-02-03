import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Define protected routes and allowed roles
const PROTECTED_ROUTES = {
    '/admin': ['admin'],
    '/doctor': ['doctor'],
    '/patient': ['patient'],
    '/nurse': ['nurse'],
    '/lab': ['lab'],
    '/register': ['register'],
    '/pharmacy': ['pharmacy'],
    '/inventory': ['inventory'],
};

export async function middleware(request) {
    const { pathname } = request.nextUrl;

    // 1. Check if path is protected
    const protectedPrefix = Object.keys(PROTECTED_ROUTES).find(route => pathname.startsWith(route));

    if (!protectedPrefix) {
        return NextResponse.next();
    }

    // 2. Get Token
    const token = request.headers.get('authorization')?.split(' ')[1] || request.cookies.get('token')?.value;

    if (!token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
        // 3. Verify Token using Jose (Edge compatible)
        // We need to encode the secret
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-hds-2025');
        const { payload } = await jwtVerify(token, secret);

        // 4. Role Check
        const allowedRoles = PROTECTED_ROUTES[protectedPrefix];
        if (!allowedRoles.includes(payload.role)) {
            // Authorized but not for this role
            // Redirect to their own dashboard or 403
            const userRole = payload.role;
            // Simple mapping to redirect user to their dashboard if they try to access others
            if (['admin', 'doctor', 'patient', 'nurse', 'lab', 'register', 'pharmacy'].includes(userRole)) {
                return NextResponse.redirect(new URL(`/${userRole}`, request.url));
            }
            return NextResponse.redirect(new URL('/login', request.url));
        }

        // 5. Add user info to headers for backend use (optional)
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-user-id', payload.id);
        requestHeaders.set('x-user-role', payload.role);

        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });

    } catch (error) {
        console.error('Middleware Auth Error:', error);
        return NextResponse.redirect(new URL('/login', request.url));
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/auth (login/signup)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!api/auth|_next/static|_next/image|favicon.ico|images|.*\\.png$).*)',
    ],
};
