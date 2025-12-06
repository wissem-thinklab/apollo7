import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";

export default function Register() {
    const { register, loading } = useAuthContext();
    const [form, setForm] = useState({ username: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await register(form.username, form.password);
        if (result.success) {
            navigate('/game');  // Redirect to game on success
        } else {
            // Handle error (show error message to user)
            console.error(result.message);
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-900">
            <div className="w-full max-w-md p-8 bg-gray-800 rounded-2xl shadow-xl">
                <h2 className="text-2xl font-bold text-center text-white mb-6">
                    Register
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        value={form.username}
                        onChange={handleChange}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-white outline-none"
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 text-white outline-none"
                    />

                    <button
                        type="submit"
                        className="w-full py-2 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                    >
                        Register
                    </button>
                </form>

                <p className="text-gray-400 text-sm text-center mt-4">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="text-indigo-400 hover:underline font-medium"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
