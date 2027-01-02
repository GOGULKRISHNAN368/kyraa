import type { CartItem } from '../context/CartContext';
import type { Product } from '../types/product';
import { API_BASE_URL } from './apiConfig';
import { apiFetch } from './apiClient';


export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  avatar?: string;
}

export interface BagLine {
  id: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface BagSummary {
  items: BagLine[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode: string;
}

export interface AvailableCoupon { _id: string; code: string; type: 'percentage' | 'flat'; value: number; maxDiscount?: number | null; minPurchase: number; expiresAt: string; usageLimit: number; usedCount: number; applicableProducts: string[] }

export interface ShippingAddress {
  _id: string;
  fullName: string;
  mobile: string;
  pincode: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  type: 'Home' | 'Work';
  isDefault: boolean;
}

export interface CommerceOrder {
  _id: string;
  address: string;
  items: Array<{
    productId: string;
    name: string;
    image: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  addressSnapshot: Omit<ShippingAddress, '_id' | 'isDefault'>;
  subtotal: number;
  shipping: number;
  discount: number;
  couponCode: string;
  total: number;
  status: 'pending' | 'paid' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'out for delivery' | 'delivered' | 'cancelled' | 'failed';
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentMethod: 'razorpay' | 'cashfree' | 'cod';
  estimatedDelivery: string;
  expectedDelivery?: string;
  trackingId?: string;
  cancelledBy?: string;
  cancelReason?: string;
  milestones?: { placed?: string | null; paymentVerified?: string | null; packed?: string | null; shipped?: string | null; outForDelivery?: string | null; delivered?: string | null };
  confirmationEmailSent?: boolean;
  emailStatus?: 'not_sent' | 'sent' | 'failed';
  emailError?: string;
  emailAttempts?: number;
  emailSentAt?: string | null;
  customerEmail?: string;
  createdAt?: string;
}

export interface AddressInput extends Omit<ShippingAddress, '_id' | 'isDefault'> {
  isDefault?: boolean;
}

export interface CashfreeOrder {
  orderId: string;
  cashfreeOrderId: string;
  paymentSessionId: string;
  amount: number;
  currency: string;
}

export class CheckoutApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'CheckoutApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await apiFetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: 'include'
    });
  } catch (error) {
    const stillStarting = error instanceof Error && error.name === 'AbortError';
    throw new CheckoutApiError(
      stillStarting ? 'The store is still starting. Please try again in a moment.' : "Can't reach the server. Please try again.",
      0
    );
  }
  if ([502, 503, 504].includes(response.status)) {
    throw new CheckoutApiError('The store is still starting. Please try again in a moment.', response.status);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === false) {
    throw new CheckoutApiError(
      result?.error || `The request could not be completed (${response.status}).`,
      response.status
    );
  }
  return result?.data as T;
}

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  body: JSON.stringify(body)
});

export const authApi = {
  me: () => request<{ user: AuthUser }>('/auth/me').then((result) => result.user),
  requestEmailCode: (email: string, mode: 'login' | 'signup', termsAccepted = false) =>
    request<{ message: string }>('/auth/email/start', json({ email, mode, termsAccepted })),
  verifyEmailCode: (email: string, code: string) =>
    request<{ user: AuthUser; isNewUser: boolean }>('/auth/email/verify', json({ email, code })),
  login: (email: string, password: string) =>
    request<{ user: AuthUser }>('/auth/login', json({ email, password })).then((result) => result.user),
  register: (input: { fullName: string; email: string; mobile?: string; password: string }) =>
    request<{ user: AuthUser }>('/auth/register', json(input)).then((result) => result.user),
  google: (credential: string) =>
    request<{ user: AuthUser; isNewUser: boolean }>('/auth/google', json({ credential })),
  requestPasswordReset: (email: string) =>
    request<{ message: string }>('/auth/password/forgot', json({ email })),
  resetPassword: (token: string, password: string) =>
    request<{ user: AuthUser }>('/auth/password/reset', json({ token, password })).then((result) => result.user),
  logout: () => request<void>('/auth/logout', json({})),
  updateMe: (input: { fullName: string; email: string; mobile: string }) =>
    request<{ user: AuthUser }>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(input),
      headers: { 'Content-Type': 'application/json' }
    }).then((result) => result.user)
};

const bagPayload = (items: CartItem[]) => ({
  items: items.map((item) => ({
    productId: item.product.id,
    size: item.selectedSize,
    color: item.selectedColor.name,
    quantity: item.quantity
  }))
});

export const checkoutApi = {
  availableCoupons: (cartTotal: number, productIds: string[]) => request<AvailableCoupon[]>(`/coupons/available?cartTotal=${cartTotal}&productIds=${encodeURIComponent(productIds.join(','))}`),
  quoteBag: (items: CartItem[], couponCode = '') =>
    request<Omit<BagSummary, 'items'>>('/bag/quote', {
      ...json({
        ...bagPayload(items),
        couponCode
      })
    }),
  getBag: (couponCode = '') =>
    request<BagSummary>(`/bag${couponCode ? `?couponCode=${encodeURIComponent(couponCode)}` : ''}`),
  addBagItem: (item: CartItem) =>
    request<BagSummary>('/bag', {
      ...json({
        productId: item.product.id,
        size: item.selectedSize,
        color: item.selectedColor.name,
        quantity: item.quantity
      })
    }),
  mergeBag: (items: CartItem[]) =>
    request<BagSummary>('/bag/merge', json(bagPayload(items))),
  updateBagItem: (id: string, quantity: number) =>
    request<BagSummary>(`/bag/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
      headers: { 'Content-Type': 'application/json' }
    }),
  removeBagItem: (id: string) =>
    request<BagSummary>(`/bag/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  clearBag: () => request<BagSummary>('/bag', { method: 'DELETE' }),
  listAddresses: () => request<ShippingAddress[]>('/addresses'),
  createAddress: (input: AddressInput) =>
    request<ShippingAddress>('/addresses', json(input)),
  updateAddress: (id: string, input: AddressInput) =>
    request<ShippingAddress>(`/addresses/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
      headers: { 'Content-Type': 'application/json' }
    }),
  deleteAddress: (id: string) =>
    request<void>(`/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  createOrder: (addressId: string, couponCode: string) =>
    request<CommerceOrder>('/orders/create', json({ addressId, couponCode })),
  getOrder: (id: string) => request<CommerceOrder>(`/orders/${encodeURIComponent(id)}`),
  listOrders: () => request<CommerceOrder[]>('/orders'),
  cancelOrder: (id:string, reason='Cancelled by customer') => request<CommerceOrder>(`/orders/${encodeURIComponent(id)}/cancel`, json({reason})),
  paymentOptions: () =>
    request<{ codEnabled: boolean; cashfreeEnabled: boolean; cashfreeMode: 'sandbox' | 'production' }>('/payments/options'),
  createPayment: (orderId: string, method: 'cashfree' | 'cod') =>
    request<CashfreeOrder | { orderId: string; method: 'cod'; emailSent: boolean }>(
      '/payments/create',
      json({ orderId, method })
    ),
  verifyPayment: (details: { orderId: string; cashfreeOrderId: string }) =>
    request<{ orderId: string; emailSent: boolean; status: 'paid' | 'pending' | 'failed' }>('/payments/verify', json(details)),
  failPayment: (orderId: string, cashfreeOrderId: string) =>
    request<void>('/payments/fail', json({ orderId, cashfreeOrderId }))
};
