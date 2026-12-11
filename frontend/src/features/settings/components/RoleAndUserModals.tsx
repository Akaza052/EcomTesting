import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { SelectField } from "@/components/forms/SelectField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import { useActorMeta } from "@/hooks/useActorMeta";
import {
  managedAdminUserSchema,
  roleFormSchema,
  type ManagedAdminUserFormValues,
  type RoleFormValues,
} from "@/schemas/phase5.schema";
import {
  ADMIN_MODULES_META,
  ALL_PERMISSION_ACTIONS,
} from "@/services/mockPhase5Data";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type {
  AdminModuleKey,
  AdminRoleDefinition,
  ManagedAdminUser,
  PermissionAction,
  RolePermissionsMap,
} from "@/types/phase5.types";

interface AdminUserFormModalProps {
  isOpen: boolean;
  editingUser: ManagedAdminUser | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function AdminUserFormModal({
  isOpen,
  editingUser,
  onClose,
  onSaved,
}: AdminUserFormModalProps) {
  const actor = useActorMeta();
  const roles = usePhase5Store((state) => state.roles);
  const saveAdminUser = usePhase5Store((state) => state.saveAdminUser);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ManagedAdminUserFormValues>({
    resolver: zodResolver(managedAdminUserSchema),
    defaultValues: {
      name: "",
      email: "",
      roleId: roles[0]?.id ?? "",
      department: "",
      status: "Active",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingUser) {
      reset({
        name: editingUser.name,
        email: editingUser.email,
        roleId: editingUser.roleId,
        department: editingUser.department,
        status: editingUser.status,
      });
    } else {
      reset({
        name: "",
        email: "",
        roleId: roles[0]?.id ?? "",
        department: "",
        status: "Active",
      });
    }
  }, [isOpen, editingUser, roles, reset]);

  async function onSubmit(values: ManagedAdminUserFormValues) {
    setErrorMsg(null);
    try {
      const saved = await saveAdminUser(editingUser?.id ?? null, values, actor);
      onSaved(
        editingUser
          ? `Admin user "${saved.name}" updated.`
          : `Admin user "${saved.name}" created.`,
      );
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to save admin user.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingUser ? "Edit Admin User" : "Create Admin User"}
      description="Assign RBAC role, department, and account status."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <FormField
          id="admin-user-name"
          label="Full name"
          required
          error={errors.name?.message}
        >
          <TextInput
            id="admin-user-name"
            hasError={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

        <FormField
          id="admin-user-email"
          label="Email address"
          required
          error={errors.email?.message}
        >
          <TextInput
            id="admin-user-email"
            type="email"
            hasError={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            id="admin-user-role"
            label="Role"
            required
            error={errors.roleId?.message}
          >
            <SelectField
              id="admin-user-role"
              options={roles.map((r) => ({ value: r.id, label: r.name }))}
              {...register("roleId")}
            />
          </FormField>

          <FormField
            id="admin-user-status"
            label="Status"
            required
            error={errors.status?.message}
          >
            <SelectField
              id="admin-user-status"
              options={[
                { value: "Active", label: "Active" },
                { value: "Suspended", label: "Suspended" },
              ]}
              {...register("status")}
            />
          </FormField>
        </div>

        <FormField
          id="admin-user-department"
          label="Department"
          required
          error={errors.department?.message}
        >
          <TextInput
            id="admin-user-department"
            hasError={Boolean(errors.department)}
            {...register("department")}
          />
        </FormField>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {editingUser ? "Save user" : "Create user"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function emptyPermissionsMap(): RolePermissionsMap {
  return {
    dashboard: ["view"],
    products: [],
    categories: [],
    orders: [],
    customers: [],
    inventory: [],
    coupons: [],
    reports: [],
    cms: [],
    settings: [],
    usersPermissions: [],
    activityLogs: [],
  };
}

interface RoleFormModalProps {
  isOpen: boolean;
  editingRole: AdminRoleDefinition | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function RoleFormModal({
  isOpen,
  editingRole,
  onClose,
  onSaved,
}: RoleFormModalProps) {
  const actor = useActorMeta();
  const saveRole = usePhase5Store((state) => state.saveRole);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<RolePermissionsMap>(
    emptyPermissionsMap(),
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingRole) {
      reset({
        name: editingRole.name,
        description: editingRole.description,
      });
      setPermissions({ ...editingRole.permissions });
    } else {
      reset({ name: "", description: "" });
      setPermissions(emptyPermissionsMap());
    }
  }, [isOpen, editingRole, reset]);

  function togglePermission(moduleKey: AdminModuleKey, action: PermissionAction) {
    setPermissions((prev) => {
      const current = prev[moduleKey] ?? [];
      const next = current.includes(action)
        ? current.filter((a) => a !== action)
        : [...current, action];
      return { ...prev, [moduleKey]: next };
    });
  }

  async function onSubmit(values: RoleFormValues) {
    setErrorMsg(null);
    try {
      const saved = await saveRole(
        editingRole?.id ?? null,
        {
          name: values.name,
          description: values.description,
          permissions,
        },
        actor,
      );
      onSaved(`Role "${saved.name}" permissions saved.`);
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to save role.",
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRole ? "Edit Role & Permissions" : "Create Role"}
      description="Configure role metadata and granular module permissions."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
      >
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <FormField
          id="role-name"
          label="Role name"
          required
          error={errors.name?.message}
        >
          <TextInput
            id="role-name"
            disabled={Boolean(editingRole?.isSystem)}
            hasError={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

        <FormField
          id="role-description"
          label="Description"
          required
          error={errors.description?.message}
        >
          <TextInput
            id="role-description"
            hasError={Boolean(errors.description)}
            {...register("description")}
          />
        </FormField>

        <div>
          <p className="mb-2 text-xs font-semibold text-slate-700">
            Module Permission Matrix
          </p>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2">Module</th>
                  {ALL_PERMISSION_ACTIONS.map((action) => (
                    <th key={action} className="px-2 py-2 text-center">
                      {action}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {ADMIN_MODULES_META.map((mod) => (
                  <tr key={mod.key}>
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {mod.label}
                    </td>
                    {ALL_PERMISSION_ACTIONS.map((action) => {
                      const checked = (permissions[mod.key] ?? []).includes(
                        action,
                      );
                      return (
                        <td key={action} className="px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            aria-label={`${mod.label} ${action}`}
                            checked={checked}
                            onChange={() => togglePermission(mod.key, action)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Save role
          </Button>
        </div>
      </form>
    </Modal>
  );
}

