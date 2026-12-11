/** Single source of truth for storefront and admin URLs. */
export const routes = {
  cart: "/cart",
  checkout: "/checkout",
  payment: "/payment",
  orderConfirmation: (orderId: string) => `/order-confirmation/${orderId}`,
  wishlist: "/wishlist",
  catalogue: "/",
  products: "/products",
  productDetails: "/products/:id",
  manageProducts: "/admin/products",
  login: "/login",
  register: "/register",
} as const;

