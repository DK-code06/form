import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react'; // <--- Import ReactNode
 // <--- Import ReactNode

// Define the props interface
interface ProtectedRouteProps {
    children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const isAdmin = localStorage.getItem('isAdmin');

    if (!isAdmin) {
        // If not admin, redirect to login page (which is now "/")
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;