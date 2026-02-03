"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, Loader2, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { authService } from "@/services/api";

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsLoading(true);

        try {
            // Using the real auth service
            const response = await authService.login({ email: username, password });

            if (response.success) {
                const { token, user } = response;

                // Save to Auth Context
                login({
                    token,
                    role: user.role,
                    username: user.name || user.email,
                    id: user.id
                });

                // Redirect based on role
                const role = user.role.toLowerCase();
                switch (role) {
                    case "patient": router.push("/patient"); break;
                    case "doctor": router.push("/doctor"); break;
                    case "nurse": router.push("/nurse"); break;
                    case "lab": case "lab_technician": router.push("/lab"); break;
                    case "admin": case "administrator": case "superadmin": router.push("/admin"); break;
                    case "pharmacy": case "pharmacist": router.push("/pharmacy"); break;
                    case "receptionist": case "register": router.push("/register"); break;
                    default:
                        // Fallback: if role matches a route, try that, else home
                        router.push(`/${role}`);
                        break;
                }
            } else {
                setMessage(response.message || "Login failed");
            }

        } catch (err) {
            console.error("Login Error:", err);
            // Extract error message if available
            const msg = err.response?.data?.message || err.customMessage || "Invalid credentials. Please try again.";
            setMessage(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side - Visual & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-blue-600 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-900 opacity-90 transition-opacity duration-1000" />

                {/* Decorative Circles */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

                <div className="relative z-10 flex flex-col justify-center px-12 text-white h-full w-full">
                    <div className="mb-12">
                        {/* Placeholder for Logo if image provided, using text for now */}
                        <div className="text-5xl font-extrabold tracking-tight mb-4">Dscape<span className="text-blue-200">.AI</span></div>
                        <h1 className="text-4xl font-bold leading-tight mb-6">
                            Next Generation <br /> Healthcare Management
                        </h1>
                        <p className="text-lg text-blue-100 max-w-md leading-relaxed">
                            Streamline hospital operations, enhance patient care, and manage resources efficiently with our advanced AI-powered platform.
                        </p>
                    </div>

                    <div className="flex gap-4 text-sm text-blue-200/80 font-medium">
                        <span>Reliable</span>
                        <span>•</span>
                        <span>Secure</span>
                        <span>•</span>
                        <span>Fast</span>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-gray-50">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <div className="lg:hidden text-3xl font-extrabold text-blue-600 mb-8 inline-block">Dscape.AI</div>
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Welcome back</h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Please enter your details to sign in.
                        </p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                        <div className="space-y-5">
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2">Username or Email</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white shadow-sm text-gray-900 placeholder-gray-400"
                                        placeholder="Enter your username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white shadow-sm text-gray-900 placeholder-gray-400"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <a href="#" className="font-medium text-blue-600 hover:text-blue-500 hover:underline">
                                    Forgot password?
                                </a>
                            </div>
                        </div>

                        {message && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin h-5 w-5" />
                            ) : (
                                <>
                                    Sign In <ArrowRight className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Don't have an account?{" "}
                            <Link href="/signup" className="font-semibold text-blue-600 hover:text-blue-500 hover:underline">
                                Sign up for free
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
