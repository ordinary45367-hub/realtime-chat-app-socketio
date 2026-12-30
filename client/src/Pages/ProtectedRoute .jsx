import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <div>Loading</div>;
  }
  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}

export default ProtectedRoute;
