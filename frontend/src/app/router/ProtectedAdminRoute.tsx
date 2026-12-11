import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/feedback/LoadingSpinner";
import { useAuthStore } from "@/stores/authStore";

/**
 * Guards admin routes by checking mock authentication state and redirecting
 * unauthenticated visitors to /admin/login with their intended location.
 */
export function ProtectedAdminRoute() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (!isHydrated) {
    return <FullPageLoader label="Verifying admin session..." />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

