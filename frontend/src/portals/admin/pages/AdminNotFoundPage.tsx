import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";

export function AdminNotFoundPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const targetPath = isAuthenticated ? "/admin/dashboard" : "/admin/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">
          This route does not exist
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          The page you requested could not be found in the admin portal.
        </p>
        <div className="mt-6">
          <Link to={targetPath}>
            <Button
              type="button"
              variant="primary"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              {isAuthenticated ? "Return to Dashboard" : "Go to Admin Login"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

