"use client";
import { useState } from "react";
import axios from "axios";

export default function LoginPage() {
    const [loginForm, setLoginForm] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    const handleInputChange = (e) => {
        const { value, name } = e.target;
        setLoginForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const resp = await axios.post("/api/auth/login", loginForm);
            window.location.replace("/dashboard");
            alert("Login successfully")
        } catch (err) {
            setError(err.reponse?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="w-screen h-screen flex flex-col justify-center items-center bg-gray-50">

            <form
                onSubmit={handleSubmit}
                className="bg-white p-6 rounded shadow-md w-full max-w-sm grid gap-4">

                <h1 className="text-center text-xl font-semibold">login</h1>
                <div className="flex flex-col">
                    <label htmlFor="email" className="mb-1 text-sm font-medium">Email</label>
                    <input value={loginForm.email} name="email" type="email" className=" p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange} />

                </div>
                <div className="flex flex-col">
                    <label htmlFor="password" className="mb-1 text-sm font-medium">Password</label>
                    <input value={loginForm.password} name="password" type="password" className="p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange} />
                </div>
                <button type="submit" className="rounded border-0 text-sm bg-blue-600 p-2 font-semibold text-white hover:bg-blue-700">Login</button>
            </form>
            <span className="text-gray-500 text-sm">
                <p>Don't have an account?{" "} <a href="/auth/signup" className="hover:underline hover:text-blue-700 font-semibold">Sign Up</a></p>
            </span>
        </div >
    );
}