import { Edit2, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AdminUserFormModal,
  RoleFormModal,
} from "@/features/settings/components/RoleAndUserModals";
import { useActorMeta } from "@/hooks/useActorMeta";
import { MockPhase5Error, usePhase5Store } from "@/stores/phase5Store";
import type {
  AdminAccountStatus,
  AdminRoleDefinition,
  ManagedAdminUser,
} from "@/types/phase5.types";
import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/initials";

type UsersTab = "users" | "roles";

export function AdminUsersPermissionsPage() {
  const actor = useActorMeta();
  const adminUsers = usePhase5Store((state) => state.adminUsers);
  const roles = usePhase5Store((state) => state.roles);
  const deleteAdminUser = usePhase5Store((state) => state.deleteAdminUser);
  const deleteRole = usePhase5Store((state) => state.deleteRole);

  const [activeTab, setActiveTab] = useState<UsersTab>("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AdminAccountStatus>(
    "ALL",
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedAdminUser | null>(null);

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleDefinition | null>(
    null,
  );

  const [deletingUser, setDeletingUser] = useState<ManagedAdminUser | null>(
    null,
  );
  const [deletingRole, setDeletingRole] = useState<AdminRoleDefinition | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const roleMap = useMemo(
    () => new Map(roles.map((r) => [r.id, r.name])),
    [roles],
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return adminUsers.filter((user) => {
      if (statusFilter !== "ALL" && user.status !== statusFilter) return false;
      if (!q) return true;
      return (
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.department.toLowerCase().includes(q)
      );
    });
  }, [adminUsers, searchQuery, statusFilter]);

  async function handleConfirmDeleteUser() {
    if (!deletingUser) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminUser(deletingUser.id, actor);
      setFeedback(`Admin user "${deletingUser.name}" removed.`);
      setDeletingUser(null);
    } catch (error) {
      setDeleteError(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to delete admin user.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleConfirmDeleteRole() {
    if (!deletingRole) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteRole(deletingRole.id, actor);
      setFeedback(`Role "${deletingRole.name}" deleted.`);
      setDeletingRole(null);
    } catch (error) {
      setDeleteError(
        error instanceof MockPhase5Error
          ? error.message
          : "Unable to delete role.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Users & Permissions"
        description="Manage administrator accounts, RBAC roles, and granular module permissions."
        actions={
          <Button
            type="button"
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setFeedback(null);
              if (activeTab === "users") {
                setEditingUser(null);
                setIsUserModalOpen(true);
              } else {
                setEditingRole(null);
                setIsRoleModalOpen(true);
              }
            }}
          >
            {activeTab === "users" ? "Add Admin User" : "Create Role"}
          </Button>
        }
      />

      {feedback && <Alert variant="success">{feedback}</Alert>}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Users and permissions tabs"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "users"}
          onClick={() => setActiveTab("users")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
            activeTab === "users"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
          )}
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Admin Users ({adminUsers.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "roles"}
          onClick={() => setActiveTab("roles")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
            activeTab === "roles"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Roles & Permissions ({roles.length})</span>
        </button>
      </div>

      {activeTab === "users" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <SearchInput
                  aria-label="Search admin users"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by name, email, or department..."
                />
              </div>
              <div className="sm:col-span-4">
                <select
                  aria-label="Filter admin users by status"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as "ALL" | AdminAccountStatus,
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            {filteredUsers.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No admin users found"
                  description="Adjust your search or status filter."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Administrator</th>
                      <th className="px-5 py-3.5">Role & Department</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Last Login</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                              {getInitials(user.name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {user.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="info">
                            {roleMap.get(user.roleId) ?? "Unassigned"}
                          </Badge>
                          <p className="mt-1 text-xs text-slate-500">
                            {user.department}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              user.status === "Active" ? "success" : "danger"
                            }
                          >
                            {user.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {user.lastLoginAt}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit ${user.name}`}
                              onClick={() => {
                                setEditingUser(user);
                                setIsUserModalOpen(true);
                              }}
                              leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${user.name}`}
                              onClick={() => {
                                setDeleteError(null);
                                setDeletingUser(user);
                              }}
                              className="text-red-600 hover:bg-red-50"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === "roles" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => {
            const totalPermissions = Object.values(role.permissions).reduce(
              (sum, list) => sum + list.length,
              0,
            );
            const assignedCount = adminUsers.filter(
              (u) => u.roleId === role.id,
            ).length;

            return (
              <Card key={role.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle>{role.name}</CardTitle>
                    {role.isSystem && <Badge variant="info">System</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    {role.description}
                  </p>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <span>{totalPermissions} permissions</span>
                    <span>{assignedCount} admin(s)</span>
                  </div>

                  <div className="flex justify-end gap-1.5 border-t border-slate-100 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingRole(role);
                        setIsRoleModalOpen(true);
                      }}
                      leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    >
                      Permissions
                    </Button>
                    {!role.isSystem && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => {
                          setDeleteError(null);
                          setDeletingRole(role);
                        }}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AdminUserFormModal
        isOpen={isUserModalOpen}
        editingUser={editingUser}
        onClose={() => setIsUserModalOpen(false)}
        onSaved={(message) => setFeedback(message)}
      />

      <RoleFormModal
        isOpen={isRoleModalOpen}
        editingRole={editingRole}
        onClose={() => setIsRoleModalOpen(false)}
        onSaved={(message) => setFeedback(message)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        title="Remove admin user"
        description={`Remove administrator "${deletingUser?.name ?? ""}" (${deletingUser?.email ?? ""})?`}
        confirmLabel="Remove user"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDeleteUser}
        onClose={() => {
          setDeleteError(null);
          setDeletingUser(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingRole)}
        title="Delete role"
        description={`Delete role "${deletingRole?.name ?? ""}"? Roles assigned to active admin users cannot be deleted.`}
        confirmLabel="Delete role"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleConfirmDeleteRole}
        onClose={() => {
          setDeleteError(null);
          setDeletingRole(null);
        }}
      />
    </div>
  );
}

