import { lazy } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { useAuthContext } from "../context/AuthContext"
import { useEffect } from "react"
import { useState } from "react"

const Login = lazy(() => import("../pages/auth/Login"))
const Register = lazy(() => import("../pages/auth/Register"))
const Game = lazy(() => import("../pages/game/game"))

// In routing.jsx
export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, verifyToken } = useAuthContext();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            await verifyToken();
            setIsLoading(false);
        };
        checkAuth();
    }, [verifyToken]);

    if (isLoading) {
        return <div>Loading...</div>; // Or your loading component
    }

    return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export const PublicRoute = ({ children }) => {
    const { isAuthenticated, verifyToken } = useAuthContext();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            await verifyToken();
            setIsLoading(false);
        };
        checkAuth();
    }, [verifyToken]);

    if (isLoading) {
        return <div>Loading...</div>; // Or your loading component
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