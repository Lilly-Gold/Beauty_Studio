"use client";

import { useState } from "react";
import axios from "axios";

export default function SignUp() {
    const [signUpForm, setSignUpForm] = useState({
        fullname: "",
        username: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleInputChange = (e) => {
        const { value, name } = e.target;
        setSignUpForm((prev) => ({ ...prev, [name]: value, }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);


        try {
            const res = await axios.post("/api/auth/signup", signUpForm);
            if (res.status === 200) {
                window.location.href="/auth/login";
            }
        } catch (err) {

            setError(err.response?.data?.message || "Signup failed! This email is already taken.");
        } finally {
            setLoading(false);
        }


    };


    return (
        <div className="w-screen h-screen flex flex-col space-y-4 justify-center items-center bg-gray-50">

            <form onSubmit={handleSubmit}
                className="bg-white p-6 rounded shadow-md w-full max-w-sm grid gap-4">
                <h1 className="text-center text-xl font-semibold">Sign Up</h1>

                {error && <p className="text-blue-500 textsm">{error}</p>}
                <div className="flex flex-col">
                    <label htmlFor="fullname" className="mb-1 text-sm font-medium">Fullname</label>
                    <input value={signUpForm.fullname} name="fullname" type="text" className=" p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange}/>
                </div>
                <div className="flex flex-col">
                    <label htmlFor="fullname" className="mb-1 text-sm font-medium">Username</label>
                    <input value={signUpForm.username} name="username" type="text" className=" p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange} />
                </div>

                <div className="flex flex-col">
                    <label htmlFor="email" className="mb-1 text-sm font-medium">Email</label>
                    <input value={signUpForm.email} name="email" type="email" className=" p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange} />
                </div>
                <div className="flex flex-col">
                    <label htmlFor="password" className="mb-1 text-sm font-medium">Password</label>
                    <input value={signUpForm.password} name="password" type="password" className="p-2 border-2 border-gray-100 outline-0 focus:ring-2 focus:ring-blue-400 rounded" onChange={handleInputChange} />
                </div>
                <button type="submit" className="rounded border-0 text-sm bg-blue-600 p-2 font-semibold text-white hover:bg-blue-700">Create account</button>
            </form>
            <span className="text-gray-500 text-sm">
                <p>Have an account?{" "}<a href="/auth/login" className="hover:underline hover:text-blue-700 font-semibold">login</a></p>
            </span>
        </div>
    );
}