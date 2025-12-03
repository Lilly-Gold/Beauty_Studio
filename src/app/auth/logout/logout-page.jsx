"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage({CancelButton}) {
    const [countdown, setCountdown] = useState(5);
    const router = useRouter();

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    handleLogout();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleLogout = () => {
      
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');

       
        router.push('/auth/login');
    };


    return (
        <section className="flex items-center justify-center min-h-[60vh]">
            <div className="bg-white shadow-xl rounded-2xl p-8 max-w-md w-full border border-gray-100">
                <div className="text-center">
                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Confirm Logout</h1>
                    <p className="text-gray-600 mb-6">
                        You will be logged out in {countdown} seconds...
                    </p>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={CancelButton}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                        >
                            Cancel Logout
                        </button>
                        <button
                            onClick={handleLogout}
                            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                        >
                            Logout Now
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}