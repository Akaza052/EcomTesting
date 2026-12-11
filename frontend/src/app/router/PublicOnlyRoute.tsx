import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/feedback/LoadingSpinner";
import { useAuthStore } from "@/stores/authStore";

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

/**
 * Prevents authenticated admins from revisiting the login page.
 */
export function PublicOnlyRoute() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (!isHydrated) {
    return <FullPageLoader label="Loading admin portal..." />;
  }

  if (isAuthenticated) {
    const state = location.state as LocationState | null;
    const target =
      state?.from?.pathname && state.from.pathname !== "/admin/login"
        ? `${state.from.pathname}${state.from.search ?? ""}`
        : "/admin/dashboard";
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

