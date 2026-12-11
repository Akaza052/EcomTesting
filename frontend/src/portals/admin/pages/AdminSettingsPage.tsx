import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, Building2, Lock, Settings as SettingsIcon, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextareaField } from "@/components/forms/TextareaField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useActorMeta } from "@/hooks/useActorMeta";
import {
  adminProfileSchema,
  generalSettingsSchema,
  securitySettingsSchema,
  storeInfoSchema,
} from "@/schemas/phase5.schema";
import { useAuthStore } from "@/stores/authStore";
import { usePhase5Store } from "@/stores/phase5Store";
import type {
  GeneralSettings,
  NotificationSettings,
  SecuritySettings,
  StoreInfoSettings,
} from "@/types/phase5.types";
import { cn } from "@/utils/cn";

type SettingsTab =
  | "general"
  | "store"
  | "profile"
  | "notifications"
  | "security";

export function AdminSettingsPage() {
  const actor = useActorMeta();
  const authUser = useAuthStore((state) => state.user);
  const authToken = useAuthStore((state) => state.token);
  const rememberMe = useAuthStore((state) => state.rememberMe);
  const setSession = useAuthStore((state) => state.setSession);

  const generalSettings = usePhase5Store((state) => state.generalSettings);
  const storeInfo = usePhase5Store((state) => state.storeInfo);
  const notificationSettings = usePhase5Store(
    (state) => state.notificationSettings,
  );
  const securitySettings = usePhase5Store((state) => state.securitySettings);

  const saveGeneralSettings = usePhase5Store(
    (state) => state.saveGeneralSettings,
  );
  const saveStoreInfo = usePhase5Store((state) => state.saveStoreInfo);
  const saveNotificationSettings = usePhase5Store(
    (state) => state.saveNotificationSettings,
  );
  const saveSecuritySettings = usePhase5Store(
    (state) => state.saveSecuritySettings,
  );
  const recordActivity = usePhase5Store((state) => state.recordActivity);

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [feedback, setFeedback] = useState<string | null>(null);

  const [notifState, setNotifState] =
    useState<NotificationSettings>(notificationSettings);
  const [isSavingNotifs, setIsSavingNotifs] = useState(false);

  const [pendingSecurity, setPendingSecurity] =
    useState<SecuritySettings | null>(null);
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);

  const generalForm = useForm<GeneralSettings>({
    resolver: zodResolver(generalSettingsSchema),
    values: generalSettings,
  });

  const storeForm = useForm<StoreInfoSettings>({
    resolver: zodResolver(storeInfoSchema),
    values: storeInfo,
  });

  const profileForm = useForm<{ name: string; department: string }>({
    resolver: zodResolver(adminProfileSchema),
    values: {
      name: authUser?.name ?? "",
      department: authUser?.department ?? "",
    },
  });

  const securityForm = useForm<SecuritySettings>({
    resolver: zodResolver(securitySettingsSchema),
    values: securitySettings,
  });

  async function onSaveGeneral(values: GeneralSettings) {
    setFeedback(null);
    await saveGeneralSettings(values, actor);
    setFeedback("General settings saved successfully.");
  }

  async function onSaveStore(values: StoreInfoSettings) {
    setFeedback(null);
    await saveStoreInfo(values, actor);
    setFeedback("Store information updated successfully.");
  }

  async function onSaveProfile(values: { name: string; department: string }) {
    setFeedback(null);
    if (authUser && authToken) {
      setSession({
        user: {
          ...authUser,
          name: values.name.trim(),
          department: values.department.trim(),
        },
        token: authToken,
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
        rememberMe,
      });
      recordActivity({
        actor: {
          ...actor,
          actorName: values.name.trim(),
        },
        module: "Settings",
        action: "Updated administrator profile details",
        target: authUser.email,
      });
      setFeedback("Profile settings updated successfully.");
    }
  }

  async function onSaveNotifications() {
    setFeedback(null);
    setIsSavingNotifs(true);
    try {
      await saveNotificationSettings(notifState, actor);
      setFeedback("Notification preferences saved.");
    } finally {
      setIsSavingNotifs(false);
    }
  }

  async function onConfirmSecuritySave() {
    if (!pendingSecurity) return;
    setIsSavingSecurity(true);
    try {
      await saveSecuritySettings(pendingSecurity, actor);
      setFeedback("Security settings updated.");
      setPendingSecurity(null);
    } finally {
      setIsSavingSecurity(false);
    }
  }

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof SettingsIcon }> = [
    { id: "general", label: "General", icon: SettingsIcon },
    { id: "store", label: "Store Info", icon: Building2 },
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Lock },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Configure general platform defaults, store identity, profile,
          notifications, and security policies.
        </p>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <div
        role="tablist"
        aria-label="Admin settings sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setFeedback(null);
                setActiveTab(tab.id);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>
              Regional currency, timezone, inventory thresholds, and storefront
              availability.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={generalForm.handleSubmit(onSaveGeneral)}
              noValidate
              className="max-w-2xl space-y-4"
            >
              <FormField
                id="gen-platform-name"
                label="Platform name"
                required
                error={generalForm.formState.errors.platformName?.message}
              >
                <TextInput
                  id="gen-platform-name"
                  hasError={Boolean(generalForm.formState.errors.platformName)}
                  {...generalForm.register("platformName")}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField
                  id="gen-currency"
                  label="Default currency"
                  required
                  error={generalForm.formState.errors.defaultCurrency?.message}
                >
                  <SelectField
                    id="gen-currency"
                    options={[
                      { value: "INR", label: "INR (₹)" },
                      { value: "USD", label: "USD ($)" },
                    ]}
                    {...generalForm.register("defaultCurrency")}
                  />
                </FormField>

                <FormField
                  id="gen-timezone"
                  label="Timezone"
                  required
                  error={generalForm.formState.errors.timezone?.message}
                >
                  <SelectField
                    id="gen-timezone"
                    options={[
                      { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
                      { value: "UTC", label: "UTC" },
                    ]}
                    {...generalForm.register("timezone")}
                  />
                </FormField>

                <FormField
                  id="gen-low-stock"
                  label="Low-stock alert limit"
                  required
                  error={
                    generalForm.formState.errors.lowStockAlertThreshold?.message
                  }
                >
                  <TextInput
                    id="gen-low-stock"
                    type="number"
                    min={1}
                    {...generalForm.register("lowStockAlertThreshold", {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>
              </div>

              <Checkbox
                id="gen-maintenance"
                label="Enable storefront maintenance mode"
                description="Temporarily pause customer checkout while displaying maintenance notice."
                {...generalForm.register("maintenanceMode")}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={generalForm.formState.isSubmitting}
                >
                  Save General Settings
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Store Information */}
      {activeTab === "store" && (
        <Card>
          <CardHeader>
            <CardTitle>Store Information</CardTitle>
            <CardDescription>
              Legal entity details, GST registration, and customer support
              contact info.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={storeForm.handleSubmit(onSaveStore)}
              noValidate
              className="max-w-2xl space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="store-name"
                  label="Store display name"
                  required
                  error={storeForm.formState.errors.storeName?.message}
                >
                  <TextInput
                    id="store-name"
                    hasError={Boolean(storeForm.formState.errors.storeName)}
                    {...storeForm.register("storeName")}
                  />
                </FormField>

                <FormField
                  id="store-legal"
                  label="Legal entity"
                  required
                  error={storeForm.formState.errors.legalEntity?.message}
                >
                  <TextInput
                    id="store-legal"
                    hasError={Boolean(storeForm.formState.errors.legalEntity)}
                    {...storeForm.register("legalEntity")}
                  />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField
                  id="store-email"
                  label="Support email"
                  required
                  error={storeForm.formState.errors.supportEmail?.message}
                >
                  <TextInput
                    id="store-email"
                    type="email"
                    hasError={Boolean(storeForm.formState.errors.supportEmail)}
                    {...storeForm.register("supportEmail")}
                  />
                </FormField>

                <FormField
                  id="store-phone"
                  label="Support phone"
                  required
                  error={storeForm.formState.errors.supportPhone?.message}
                >
                  <TextInput
                    id="store-phone"
                    hasError={Boolean(storeForm.formState.errors.supportPhone)}
                    {...storeForm.register("supportPhone")}
                  />
                </FormField>

                <FormField
                  id="store-gstin"
                  label="GSTIN / Tax ID"
                  required
                  error={storeForm.formState.errors.gstin?.message}
                >
                  <TextInput
                    id="store-gstin"
                    hasError={Boolean(storeForm.formState.errors.gstin)}
                    {...storeForm.register("gstin")}
                  />
                </FormField>
              </div>

              <FormField
                id="store-address"
                label="Registered business address"
                required
                error={storeForm.formState.errors.address?.message}
              >
                <TextareaField
                  id="store-address"
                  rows={2}
                  hasError={Boolean(storeForm.formState.errors.address)}
                  {...storeForm.register("address")}
                />
              </FormField>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={storeForm.formState.isSubmitting}
                >
                  Save Store Information
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Profile Settings */}
      {activeTab === "profile" && (
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Update your active administrator display name and department.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              noValidate
              className="max-w-xl space-y-4"
            >
              <FormField
                id="profile-name"
                label="Display name"
                required
                error={profileForm.formState.errors.name?.message}
              >
                <TextInput
                  id="profile-name"
                  hasError={Boolean(profileForm.formState.errors.name)}
                  {...profileForm.register("name")}
                />
              </FormField>

              <FormField
                id="profile-department"
                label="Department"
                required
                error={profileForm.formState.errors.department?.message}
              >
                <TextInput
                  id="profile-department"
                  hasError={Boolean(profileForm.formState.errors.department)}
                  {...profileForm.register("department")}
                />
              </FormField>

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Email: <span className="font-semibold">{authUser?.email}</span>{" "}
                · Role: <span className="font-semibold">{authUser?.role}</span>
              </div>

              <Button type="submit" variant="primary">
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Notification Preferences */}
      {activeTab === "notifications" && (
        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
            <CardDescription>
              Choose which operational and security alerts are delivered to
              administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="max-w-xl space-y-4">
            <Checkbox
              id="notif-new-orders"
              label="New order alerts"
              description="Notify when high-value or B2B orders require approval."
              checked={notifState.newOrderAlerts}
              onChange={(event) =>
                setNotifState((prev) => ({
                  ...prev,
                  newOrderAlerts: event.target.checked,
                }))
              }
            />
            <Checkbox
              id="notif-low-stock"
              label="Low-stock inventory alerts"
              description="Alert warehouse managers when SKUs drop below threshold."
              checked={notifState.lowStockAlerts}
              onChange={(event) =>
                setNotifState((prev) => ({
                  ...prev,
                  lowStockAlerts: event.target.checked,
                }))
              }
            />
            <Checkbox
              id="notif-daily-digest"
              label="Daily revenue digest"
              description="Send end-of-day sales and fulfillment summary."
              checked={notifState.dailyRevenueDigest}
              onChange={(event) =>
                setNotifState((prev) => ({
                  ...prev,
                  dailyRevenueDigest: event.target.checked,
                }))
              }
            />
            <Checkbox
              id="notif-security"
              label="Security & permission audit alerts"
              description="Immediate notice on role changes or suspended accounts."
              checked={notifState.securityAuditAlerts}
              onChange={(event) =>
                setNotifState((prev) => ({
                  ...prev,
                  securityAuditAlerts: event.target.checked,
                }))
              }
            />

            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                isLoading={isSavingNotifs}
                onClick={() => void onSaveNotifications()}
              >
                Save Notification Preferences
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Security Settings */}
      {activeTab === "security" && (
        <Card>
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
            <CardDescription>
              Configure MFA enforcement, session timeout, password strength, and
              IP restrictions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={securityForm.handleSubmit((values) =>
                setPendingSecurity(values),
              )}
              noValidate
              className="max-w-xl space-y-4"
            >
              <Checkbox
                id="sec-enforce-mfa"
                label="Enforce multi-factor authentication (MFA)"
                description="Require TOTP / MFA verification for all admin portal logins."
                {...securityForm.register("enforceMfa")}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="sec-timeout"
                  label="Session timeout (minutes)"
                  required
                  error={
                    securityForm.formState.errors.sessionTimeoutMinutes?.message
                  }
                >
                  <TextInput
                    id="sec-timeout"
                    type="number"
                    min={5}
                    max={1440}
                    {...securityForm.register("sessionTimeoutMinutes", {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>

                <FormField
                  id="sec-pw-length"
                  label="Minimum password length"
                  required
                  error={
                    securityForm.formState.errors.passwordMinLength?.message
                  }
                >
                  <TextInput
                    id="sec-pw-length"
                    type="number"
                    min={8}
                    max={64}
                    {...securityForm.register("passwordMinLength", {
                      valueAsNumber: true,
                    })}
                  />
                </FormField>
              </div>

              <Checkbox
                id="sec-ip-allowlist"
                label="Restrict admin portal by IP allowlist"
                description="Limit admin sign-ins to verified corporate VPN ranges."
                {...securityForm.register("ipAllowlistEnabled")}
              />

              <div className="pt-2">
                <Button type="submit" variant="primary">
                  Review & Save Security Policy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingSecurity)}
        variant="primary"
        title="Confirm security policy update"
        description="Updating authentication and session security settings affects all administrator accounts. Apply these policy changes?"
        confirmLabel="Apply security policy"
        isLoading={isSavingSecurity}
        onConfirm={onConfirmSecuritySave}
        onClose={() => setPendingSecurity(null)}
      />
    </div>
  );
}

