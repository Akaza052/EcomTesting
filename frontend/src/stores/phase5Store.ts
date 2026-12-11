import { create } from "zustand";
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_BLOG_CATEGORIES,
  INITIAL_BLOG_POSTS,
  INITIAL_CMS_BANNERS,
  INITIAL_CMS_FAQS,
  INITIAL_CMS_PAGES,
  INITIAL_COUPONS,
  INITIAL_GENERAL_SETTINGS,
  INITIAL_MANAGED_ADMINS,
  INITIAL_NOTIFICATION_SETTINGS,
  INITIAL_ROLES,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_STORE_INFO,
} from "@/services/mockPhase5Data";
import type {
  ActivitySeverity,
  AdminActivityLog,
  AdminRoleDefinition,
  CmsBanner,
  CmsBannerInput,
  CmsBlogCategory,
  CmsBlogPost,
  CmsBlogPostInput,
  CmsFaq,
  CmsFaqInput,
  CmsPage,
  CmsPageInput,
  Coupon,
  CouponInput,
  GeneralSettings,
  ManagedAdminUser,
  ManagedAdminUserInput,
  NotificationSettings,
  RolePermissionsMap,
  SecuritySettings,
  StoreInfoSettings,
} from "@/types/phase5.types";
import { delay } from "@/utils/async";
import { getTodayIsoDate } from "@/utils/formatters";

export class MockPhase5Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockPhase5Error";
  }
}

function formatNow(): string {
  const now = new Date();
  const date = getTodayIsoDate();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${date} ${h}:${m}`;
}

interface ActorMeta {
  actorName: string;
  actorEmail: string;
  roleName: string;
}

interface Phase5State {
  coupons: Coupon[];
  cmsPages: CmsPage[];
  cmsBanners: CmsBanner[];
  cmsFaqs: CmsFaq[];
  blogCategories: CmsBlogCategory[];
  blogPosts: CmsBlogPost[];
  generalSettings: GeneralSettings;
  storeInfo: StoreInfoSettings;
  notificationSettings: NotificationSettings;
  securitySettings: SecuritySettings;
  roles: AdminRoleDefinition[];
  adminUsers: ManagedAdminUser[];
  activityLogs: AdminActivityLog[];

  recordActivity: (params: {
    actor: ActorMeta;
    module: string;
    action: string;
    target: string;
    severity?: ActivitySeverity;
  }) => void;

  // Coupons
  createCoupon: (input: CouponInput, actor: ActorMeta) => Promise<Coupon>;
  updateCoupon: (
    id: string,
    input: CouponInput,
    actor: ActorMeta,
  ) => Promise<Coupon>;
  deleteCoupon: (id: string, actor: ActorMeta) => Promise<void>;

  // CMS Pages
  createCmsPage: (input: CmsPageInput, actor: ActorMeta) => Promise<CmsPage>;
  updateCmsPage: (
    id: string,
    input: CmsPageInput,
    actor: ActorMeta,
  ) => Promise<CmsPage>;
  deleteCmsPage: (id: string, actor: ActorMeta) => Promise<void>;

  // CMS Banners
  saveCmsBanner: (
    id: string | null,
    input: CmsBannerInput,
    actor: ActorMeta,
  ) => Promise<CmsBanner>;
  deleteCmsBanner: (id: string, actor: ActorMeta) => Promise<void>;

  // CMS FAQs
  saveCmsFaq: (
    id: string | null,
    input: CmsFaqInput,
    actor: ActorMeta,
  ) => Promise<CmsFaq>;
  deleteCmsFaq: (id: string, actor: ActorMeta) => Promise<void>;

  // CMS Blogs & Categories
  saveBlogPost: (
    id: string | null,
    input: CmsBlogPostInput,
    actor: ActorMeta,
  ) => Promise<CmsBlogPost>;
  deleteBlogPost: (id: string, actor: ActorMeta) => Promise<void>;
  createBlogCategory: (name: string, slug: string) => Promise<CmsBlogCategory>;
  deleteBlogCategory: (id: string) => Promise<void>;

  // Settings
  saveGeneralSettings: (
    settings: GeneralSettings,
    actor: ActorMeta,
  ) => Promise<void>;
  saveStoreInfo: (info: StoreInfoSettings, actor: ActorMeta) => Promise<void>;
  saveNotificationSettings: (
    prefs: NotificationSettings,
    actor: ActorMeta,
  ) => Promise<void>;
  saveSecuritySettings: (
    security: SecuritySettings,
    actor: ActorMeta,
  ) => Promise<void>;

  // Roles & Admin Users
  saveRole: (
    id: string | null,
    input: { name: string; description: string; permissions: RolePermissionsMap },
    actor: ActorMeta,
  ) => Promise<AdminRoleDefinition>;
  deleteRole: (id: string, actor: ActorMeta) => Promise<void>;
  saveAdminUser: (
    id: string | null,
    input: ManagedAdminUserInput,
    actor: ActorMeta,
  ) => Promise<ManagedAdminUser>;
  deleteAdminUser: (id: string, actor: ActorMeta) => Promise<void>;
}

export const usePhase5Store = create<Phase5State>((set, get) => ({
  coupons: INITIAL_COUPONS,
  cmsPages: INITIAL_CMS_PAGES,
  cmsBanners: INITIAL_CMS_BANNERS,
  cmsFaqs: INITIAL_CMS_FAQS,
  blogCategories: INITIAL_BLOG_CATEGORIES,
  blogPosts: INITIAL_BLOG_POSTS,
  generalSettings: INITIAL_GENERAL_SETTINGS,
  storeInfo: INITIAL_STORE_INFO,
  notificationSettings: INITIAL_NOTIFICATION_SETTINGS,
  securitySettings: INITIAL_SECURITY_SETTINGS,
  roles: INITIAL_ROLES,
  adminUsers: INITIAL_MANAGED_ADMINS,
  activityLogs: INITIAL_ACTIVITY_LOGS,

  recordActivity: ({ actor, module, action, target, severity = "Info" }) => {
    const entry: AdminActivityLog = {
      id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      actorName: actor.actorName,
      actorEmail: actor.actorEmail,
      roleName: actor.roleName,
      module,
      action,
      target,
      severity,
      ipAddress: "127.0.0.1",
      timestamp: formatNow(),
    };
    set((state) => ({
      activityLogs: [entry, ...state.activityLogs],
    }));
  },

  createCoupon: async (input, actor) => {
    await delay(240);
    const code = input.code.trim().toUpperCase();
    if (get().coupons.some((c) => c.code.toUpperCase() === code)) {
      throw new MockPhase5Error(`Coupon code "${code}" already exists.`);
    }
    const today = getTodayIsoDate();
    const created: Coupon = {
      ...input,
      id: `cpn_${Date.now()}`,
      code,
      usedCount: 0,
      createdAt: today,
      updatedAt: today,
    };
    set((state) => ({ coupons: [created, ...state.coupons] }));
    get().recordActivity({
      actor,
      module: "Coupons",
      action: `Created coupon ${created.code}`,
      target: created.code,
    });
    return created;
  },

  updateCoupon: async (id, input, actor) => {
    await delay(240);
    const code = input.code.trim().toUpperCase();
    const existing = get().coupons.find((c) => c.id === id);
    if (!existing) {
      throw new MockPhase5Error("Coupon could not be found.");
    }
    if (
      get().coupons.some(
        (c) => c.id !== id && c.code.toUpperCase() === code,
      )
    ) {
      throw new MockPhase5Error(`Another coupon already uses code "${code}".`);
    }
    const updated: Coupon = {
      ...existing,
      ...input,
      code,
      updatedAt: getTodayIsoDate(),
    };
    set((state) => ({
      coupons: state.coupons.map((c) => (c.id === id ? updated : c)),
    }));
    get().recordActivity({
      actor,
      module: "Coupons",
      action: `Updated coupon ${updated.code}`,
      target: updated.code,
    });
    return updated;
  },

  deleteCoupon: async (id, actor) => {
    await delay(220);
    const existing = get().coupons.find((c) => c.id === id);
    if (!existing) {
      throw new MockPhase5Error("Coupon was already removed.");
    }
    set((state) => ({
      coupons: state.coupons.filter((c) => c.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "Coupons",
      action: `Deleted coupon ${existing.code}`,
      target: existing.code,
      severity: "Warning",
    });
  },

  createCmsPage: async (input, actor) => {
    await delay(240);
    const slug = input.slug.trim().toLowerCase();
    if (get().cmsPages.some((p) => p.slug.toLowerCase() === slug)) {
      throw new MockPhase5Error(`Page slug "/${slug}" is already in use.`);
    }
    const created: CmsPage = {
      ...input,
      id: `pg_${Date.now()}`,
      slug,
      updatedBy: actor.actorName,
      updatedAt: getTodayIsoDate(),
    };
    set((state) => ({ cmsPages: [created, ...state.cmsPages] }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Created CMS page "${created.title}" (${created.status})`,
      target: `/${created.slug}`,
    });
    return created;
  },

  updateCmsPage: async (id, input, actor) => {
    await delay(240);
    const slug = input.slug.trim().toLowerCase();
    const existing = get().cmsPages.find((p) => p.id === id);
    if (!existing) {
      throw new MockPhase5Error("CMS page not found.");
    }
    if (
      get().cmsPages.some(
        (p) => p.id !== id && p.slug.toLowerCase() === slug,
      )
    ) {
      throw new MockPhase5Error(`Another page already uses slug "/${slug}".`);
    }
    const updated: CmsPage = {
      ...existing,
      ...input,
      slug,
      updatedBy: actor.actorName,
      updatedAt: getTodayIsoDate(),
    };
    set((state) => ({
      cmsPages: state.cmsPages.map((p) => (p.id === id ? updated : p)),
    }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Updated CMS page "${updated.title}" (${updated.status})`,
      target: `/${updated.slug}`,
    });
    return updated;
  },

  deleteCmsPage: async (id, actor) => {
    await delay(220);
    const existing = get().cmsPages.find((p) => p.id === id);
    if (!existing) throw new MockPhase5Error("CMS page not found.");
    set((state) => ({
      cmsPages: state.cmsPages.filter((p) => p.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Deleted CMS page "${existing.title}"`,
      target: `/${existing.slug}`,
      severity: "Warning",
    });
  },

  saveCmsBanner: async (id, input, actor) => {
    await delay(220);
    const today = getTodayIsoDate();
    if (id) {
      const existing = get().cmsBanners.find((b) => b.id === id);
      if (!existing) throw new MockPhase5Error("Banner not found.");
      const updated: CmsBanner = { ...existing, ...input, updatedAt: today };
      set((state) => ({
        cmsBanners: state.cmsBanners.map((b) => (b.id === id ? updated : b)),
      }));
      get().recordActivity({
        actor,
        module: "CMS",
        action: `Updated banner "${updated.title}"`,
        target: updated.placement,
      });
      return updated;
    }

    const created: CmsBanner = {
      ...input,
      id: `bnr_${Date.now()}`,
      updatedAt: today,
    };
    set((state) => ({ cmsBanners: [created, ...state.cmsBanners] }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Created banner "${created.title}"`,
      target: created.placement,
    });
    return created;
  },

  deleteCmsBanner: async (id, actor) => {
    await delay(200);
    const existing = get().cmsBanners.find((b) => b.id === id);
    if (!existing) throw new MockPhase5Error("Banner not found.");
    set((state) => ({
      cmsBanners: state.cmsBanners.filter((b) => b.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Deleted banner "${existing.title}"`,
      target: existing.placement,
      severity: "Warning",
    });
  },

  saveCmsFaq: async (id, input, actor) => {
    await delay(220);
    const today = getTodayIsoDate();
    if (id) {
      const existing = get().cmsFaqs.find((f) => f.id === id);
      if (!existing) throw new MockPhase5Error("FAQ entry not found.");
      const updated: CmsFaq = { ...existing, ...input, updatedAt: today };
      set((state) => ({
        cmsFaqs: state.cmsFaqs.map((f) => (f.id === id ? updated : f)),
      }));
      get().recordActivity({
        actor,
        module: "CMS",
        action: `Updated FAQ "${updated.question}"`,
        target: updated.category,
      });
      return updated;
    }

    const created: CmsFaq = {
      ...input,
      id: `faq_${Date.now()}`,
      updatedAt: today,
    };
    set((state) => ({ cmsFaqs: [...state.cmsFaqs, created] }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Added FAQ "${created.question}"`,
      target: created.category,
    });
    return created;
  },

  deleteCmsFaq: async (id, actor) => {
    await delay(200);
    const existing = get().cmsFaqs.find((f) => f.id === id);
    if (!existing) throw new MockPhase5Error("FAQ entry not found.");
    set((state) => ({
      cmsFaqs: state.cmsFaqs.filter((f) => f.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Deleted FAQ "${existing.question}"`,
      target: existing.category,
    });
  },

  saveBlogPost: async (id, input, actor) => {
    await delay(220);
    const slug = input.slug.trim().toLowerCase();
    const today = getTodayIsoDate();
    if (
      get().blogPosts.some(
        (post) => post.id !== id && post.slug.toLowerCase() === slug,
      )
    ) {
      throw new MockPhase5Error(`Blog slug "${slug}" is already in use.`);
    }

    if (id) {
      const existing = get().blogPosts.find((post) => post.id === id);
      if (!existing) throw new MockPhase5Error("Blog post not found.");
      const updated: CmsBlogPost = {
        ...existing,
        ...input,
        slug,
        updatedAt: today,
      };
      set((state) => ({
        blogPosts: state.blogPosts.map((p) => (p.id === id ? updated : p)),
      }));
      get().recordActivity({
        actor,
        module: "CMS",
        action: `Updated blog post "${updated.title}"`,
        target: updated.slug,
      });
      return updated;
    }

    const created: CmsBlogPost = {
      ...input,
      id: `blog_${Date.now()}`,
      slug,
      author: actor.actorName,
      updatedAt: today,
    };
    set((state) => ({ blogPosts: [created, ...state.blogPosts] }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Created blog post "${created.title}"`,
      target: created.slug,
    });
    return created;
  },

  deleteBlogPost: async (id, actor) => {
    await delay(200);
    const existing = get().blogPosts.find((p) => p.id === id);
    if (!existing) throw new MockPhase5Error("Blog post not found.");
    set((state) => ({
      blogPosts: state.blogPosts.filter((p) => p.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "CMS",
      action: `Deleted blog post "${existing.title}"`,
      target: existing.slug,
    });
  },

  createBlogCategory: async (name, slug) => {
    await delay(180);
    const cleanSlug = slug.trim().toLowerCase();
    if (
      get().blogCategories.some((c) => c.slug.toLowerCase() === cleanSlug)
    ) {
      throw new MockPhase5Error(`Blog category "${cleanSlug}" already exists.`);
    }
    const created: CmsBlogCategory = {
      id: `bcat_${Date.now()}`,
      name: name.trim(),
      slug: cleanSlug,
    };
    set((state) => ({ blogCategories: [...state.blogCategories, created] }));
    return created;
  },

  deleteBlogCategory: async (id) => {
    await delay(180);
    if (get().blogPosts.some((p) => p.categoryId === id)) {
      throw new MockPhase5Error(
        "Cannot delete a blog category assigned to existing posts.",
      );
    }
    set((state) => ({
      blogCategories: state.blogCategories.filter((c) => c.id !== id),
    }));
  },

  saveGeneralSettings: async (settings, actor) => {
    await delay(220);
    set({ generalSettings: settings });
    get().recordActivity({
      actor,
      module: "Settings",
      action: "Updated General platform settings",
      target: settings.platformName,
    });
  },

  saveStoreInfo: async (info, actor) => {
    await delay(220);
    set({ storeInfo: info });
    get().recordActivity({
      actor,
      module: "Settings",
      action: "Updated Store contact and tax information",
      target: info.storeName,
    });
  },

  saveNotificationSettings: async (prefs, actor) => {
    await delay(200);
    set({ notificationSettings: prefs });
    get().recordActivity({
      actor,
      module: "Settings",
      action: "Updated admin notification preferences",
      target: "Notification Matrix",
    });
  },

  saveSecuritySettings: async (security, actor) => {
    await delay(240);
    set({ securitySettings: security });
    get().recordActivity({
      actor,
      module: "Settings",
      action: "Updated security & session timeout policy",
      target: `MFA=${security.enforceMfa ? "Required" : "Optional"}`,
      severity: "Critical",
    });
  },

  saveRole: async (id, input, actor) => {
    await delay(240);
    const today = getTodayIsoDate();
    const cleanName = input.name.trim();
    if (
      get().roles.some(
        (r) => r.id !== id && r.name.toLowerCase() === cleanName.toLowerCase(),
      )
    ) {
      throw new MockPhase5Error(`Role "${cleanName}" already exists.`);
    }

    if (id) {
      const existing = get().roles.find((r) => r.id === id);
      if (!existing) throw new MockPhase5Error("Role not found.");
      const updated: AdminRoleDefinition = {
        ...existing,
        name: cleanName,
        description: input.description.trim(),
        permissions: input.permissions,
        updatedAt: today,
      };
      set((state) => ({
        roles: state.roles.map((r) => (r.id === id ? updated : r)),
      }));
      get().recordActivity({
        actor,
        module: "Users & Permissions",
        action: `Updated role permissions for "${updated.name}"`,
        target: updated.name,
        severity: "Critical",
      });
      return updated;
    }

    const created: AdminRoleDefinition = {
      id: `role_${Date.now()}`,
      name: cleanName,
      description: input.description.trim(),
      isSystem: false,
      permissions: input.permissions,
      updatedAt: today,
    };
    set((state) => ({ roles: [...state.roles, created] }));
    get().recordActivity({
      actor,
      module: "Users & Permissions",
      action: `Created role "${created.name}"`,
      target: created.name,
      severity: "Warning",
    });
    return created;
  },

  deleteRole: async (id, actor) => {
    await delay(220);
    const existing = get().roles.find((r) => r.id === id);
    if (!existing) throw new MockPhase5Error("Role not found.");
    if (existing.isSystem) {
      throw new MockPhase5Error("System roles cannot be deleted.");
    }
    if (get().adminUsers.some((u) => u.roleId === id)) {
      throw new MockPhase5Error(
        "Cannot delete a role assigned to existing admin users.",
      );
    }
    set((state) => ({
      roles: state.roles.filter((r) => r.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "Users & Permissions",
      action: `Deleted role "${existing.name}"`,
      target: existing.name,
      severity: "Warning",
    });
  },

  saveAdminUser: async (id, input, actor) => {
    await delay(240);
    const email = input.email.trim().toLowerCase();
    if (
      get().adminUsers.some(
        (u) => u.id !== id && u.email.toLowerCase() === email,
      )
    ) {
      throw new MockPhase5Error(
        `An administrator with email "${email}" already exists.`,
      );
    }

    if (id) {
      const existing = get().adminUsers.find((u) => u.id === id);
      if (!existing) throw new MockPhase5Error("Admin user not found.");
      const updated: ManagedAdminUser = {
        ...existing,
        ...input,
        email,
        name: input.name.trim(),
        department: input.department.trim(),
      };
      set((state) => ({
        adminUsers: state.adminUsers.map((u) => (u.id === id ? updated : u)),
      }));
      get().recordActivity({
        actor,
        module: "Users & Permissions",
        action: `Updated admin user "${updated.name}" (${updated.status})`,
        target: updated.email,
        severity: updated.status === "Suspended" ? "Critical" : "Info",
      });
      return updated;
    }

    const created: ManagedAdminUser = {
      ...input,
      id: `adm_${Date.now()}`,
      email,
      name: input.name.trim(),
      department: input.department.trim(),
      lastLoginAt: "Never",
      createdAt: getTodayIsoDate(),
    };
    set((state) => ({ adminUsers: [created, ...state.adminUsers] }));
    get().recordActivity({
      actor,
      module: "Users & Permissions",
      action: `Invited admin user "${created.name}"`,
      target: created.email,
      severity: "Warning",
    });
    return created;
  },

  deleteAdminUser: async (id, actor) => {
    await delay(220);
    const existing = get().adminUsers.find((u) => u.id === id);
    if (!existing) throw new MockPhase5Error("Admin user not found.");
    if (existing.email.toLowerCase() === actor.actorEmail.toLowerCase()) {
      throw new MockPhase5Error("You cannot delete your own active account.");
    }
    set((state) => ({
      adminUsers: state.adminUsers.filter((u) => u.id !== id),
    }));
    get().recordActivity({
      actor,
      module: "Users & Permissions",
      action: `Removed admin user "${existing.name}"`,
      target: existing.email,
      severity: "Critical",
    });
  },
}));

