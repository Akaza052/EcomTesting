import { useAuthStore } from "@/stores/authStore";

export function useActorMeta() {
  const user = useAuthStore((state) => state.user);
  return {
    actorName: user?.name ?? "Admin",
    actorEmail: user?.email ?? "admin@zecser.com",
    roleName: user?.role ?? "Super Admin",
  };
}

