import { lazy } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { useAuthContext } from "../context/AuthContext"
import { useEffect } from "react"
import { useState } from "react"
import Loading from "../components/loading"

const Login = lazy(() => import("../pages/auth/Login"))
const Register = lazy(() => import("../pages/auth/Register"))
const Game = lazy(() => import("../pages/game/game"))

// In routing.jsx
export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuthContext();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if we have a token in localStorage
        const token = localStorage.getItem('token');
        if (token) {
            // If we have a token, consider the user authenticated
            // You might want to verify this token with the server in a real app
            setIsLoading(false);
        } else {
            setIsLoading(false);
        }
    }, []);

    if (isLoading) {
        return <Loading />;
    }

    return isAuthenticated || localStorage.getItem('token') ? children : <Navigate to="/login" />;
};

export const PublicRoute = ({ children }) => {
    const { isAuthenticated } = useAuthContext();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            // await verifyToken();
            setIsLoading(false);
        };
        checkAuth();
    }, []);

    if (isLoading) {
        return <Loading />; // Or your loading component
    }

    return !isAuthenticated ? children : <Navigate to="/game" replace />;
}

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/game" element={<ProtectedRoute><Game /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
    )
}