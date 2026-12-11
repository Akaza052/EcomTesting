import { LockKeyhole, Shield, Store } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { APP_CONFIG } from "@/app/config/appConfig";
import { AdminLoginForm } from "@/features/auth/components/AdminLoginForm";

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const destination =
    state?.from?.pathname && state.from.pathname !== "/admin/login"
      ? `${state.from.pathname}${state.from.search ?? ""}`
      : "/admin/dashboard";

  function handleLoginSuccess() {
    navigate(destination, { replace: true });
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-12">
      {/* Left executive brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">
              {APP_CONFIG.appName}
            </p>
            <p className="text-xs text-slate-400">Enterprise Commerce Console</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-blue-300">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Role-Based Admin Access</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-white xl:text-4xl">
              Unified Commerce Operations
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Manage catalogue operations, order workflows, inventory alerts,
              promotions, CMS content, and governance from one centralized
              administrative portal.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-6 text-xs">
            <div>
              <dt className="text-slate-400">Supported Modes</dt>
              <dd className="mt-1 font-medium text-slate-100">
                Retail · Marketplace · B2B
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Session Security</dt>
              <dd className="mt-1 font-medium text-slate-100">
                Protected Admin Routes
              </dd>
            </div>
          </dl>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          ZECser Business LLP · Admin Portal Phase 1
        </p>
      </aside>

      {/* Right login card */}
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">
                {APP_CONFIG.appName}
              </p>
              <p className="text-xs text-slate-500">{APP_CONFIG.portalName}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
            <div className="mb-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <LockKeyhole className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Admin Sign In
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Enter your administrator credentials to access the dashboard.
              </p>
            </div>

            <AdminLoginForm onSuccess={handleLoginSuccess} />
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Frontend mock authentication active — no external API calls are made.
          </p>
        </div>
      </main>
    </div>
  );
}

