import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { FormField } from "@/components/forms/FormField";
import { PasswordInput } from "@/components/forms/PasswordInput";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  adminLoginSchema,
  type AdminLoginFormValues,
} from "@/schemas/auth.schema";
import {
  DEMO_CREDENTIALS_HINT,
  loginAdminMock,
  MockAuthError,
} from "@/services/mockAuthService";
import { useAuthStore } from "@/stores/authStore";
import { ForgotPasswordModal } from "./ForgotPasswordModal";

interface AdminLoginFormProps {
  onSuccess: () => void;
}

export function AdminLoginForm({ onSuccess }: AdminLoginFormProps) {
  const setSession = useAuthStore((state) => state.setSession);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const currentEmail = watch("email");

  async function onSubmit(values: AdminLoginFormValues) {
    setAuthError(null);
    try {
      const session = await loginAdminMock({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });
      setSession(session);
      onSuccess();
    } catch (error) {
      if (error instanceof MockAuthError) {
        setAuthError(error.message);
      } else {
        setAuthError("Unable to complete sign-in. Please try again.");
      }
    }
  }

  function handleFillDemoCredentials() {
    setAuthError(null);
    setValue("email", DEMO_CREDENTIALS_HINT.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS_HINT.password, {
      shouldValidate: true,
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {authError && (
          <Alert variant="error" title="Authentication failed">
            {authError}
          </Alert>
        )}

        <FormField
          id="admin-email"
          label="Email address"
          required
          error={errors.email?.message}
        >
          <TextInput
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@zecser.com"
            hasError={Boolean(errors.email)}
            disabled={isSubmitting}
            leftIcon={<Mail className="h-4 w-4" />}
            {...register("email")}
          />
        </FormField>

        <FormField
          id="admin-password"
          label="Password"
          required
          error={errors.password?.message}
          labelRight={
            <button
              type="button"
              onClick={() => setIsForgotOpen(true)}
              className="text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            >
              Forgot password?
            </button>
          }
        >
          <PasswordInput
            id="admin-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            hasError={Boolean(errors.password)}
            disabled={isSubmitting}
            {...register("password")}
          />
        </FormField>

        <div className="flex items-center justify-between">
          <Checkbox
            id="admin-remember-me"
            label="Remember me on this device"
            disabled={isSubmitting}
            {...register("rememberMe")}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
          loadingText="Signing in..."
        >
          Sign in to Admin Portal
        </Button>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span>Mock Admin Credentials</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemoCredentials}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-slate-200 transition-colors hover:bg-blue-50 hover:ring-blue-200 disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Use demo account
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Email: <code className="font-mono text-slate-800">{DEMO_CREDENTIALS_HINT.email}</code>{" "}
            · Password: <code className="font-mono text-slate-800">{DEMO_CREDENTIALS_HINT.password}</code>
          </p>
        </div>
      </form>

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        defaultEmail={currentEmail}
        onClose={() => setIsForgotOpen(false)}
      />
    </>
  );
}

