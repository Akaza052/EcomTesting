/** Single source of truth for URLs used by this module. `login` and `catalogue` belong to other teams' modules. */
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
} as const;

