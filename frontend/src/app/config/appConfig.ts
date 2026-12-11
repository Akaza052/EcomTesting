export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || "ZECser Commerce",
  portalName: "Admin Portal",
  environment: import.meta.env.VITE_APP_ENV || "development",
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA !== "false",
  defaultCurrency: import.meta.env.VITE_DEFAULT_CURRENCY || "INR",
  defaultPageSize: Number(import.meta.env.VITE_DEFAULT_PAGE_SIZE || "5") || 5,
  lowStockThreshold:
    Number(import.meta.env.VITE_LOW_STOCK_THRESHOLD || "10") || 10,
  defaultWarehouse: import.meta.env.VITE_DEFAULT_WAREHOUSE || "BLR-North Hub",
  defaultShippingCarrier:
    import.meta.env.VITE_DEFAULT_SHIPPING_CARRIER || "BlueDart Express",
  stockMovementLimit:
    Number(import.meta.env.VITE_STOCK_MOVEMENT_LIMIT || "25") || 25,
  couponCodePrefix: import.meta.env.VITE_COUPON_CODE_PREFIX || "ZEC",
  reportExportFormat: import.meta.env.VITE_REPORT_EXPORT_FORMAT || "CSV",
  sessionTimeoutMinutes:
    Number(import.meta.env.VITE_SESSION_TIMEOUT_MINUTES || "60") || 60,
  sessionStorageKey: "zecser_admin_session",
} as const;

