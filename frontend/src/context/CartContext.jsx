import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_CART_KEY = 'Khareedo.com_guest_cart';

const EMPTY_PRICING = {
  mrpTotal: 0,
  subtotal: 0,
  catalogDiscount: 0,
  couponCode: '',
  couponDiscount: 0,
  couponMessage: '',
  deliveryCharge: 0,
  gstIncluded: 0,
  totalAmount: 0,
  freeDeliveryThreshold: 999,
  amountForFreeDelivery: 999,
};

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function calculateLocalPricing(items) {
  const mrpTotal = items.reduce((sum, i) => sum + (i.product.mrp || i.product.price) * i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const deliveryCharge = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  return {
    mrpTotal,
    subtotal,
    catalogDiscount: Math.max(0, mrpTotal - subtotal),
    couponCode: '',
    couponDiscount: 0,
    couponMessage: '',
    deliveryCharge,
    gstIncluded: Math.round((subtotal - subtotal / 1.18) * 100) / 100,
    totalAmount: subtotal + deliveryCharge,
    freeDeliveryThreshold: 999,
    amountForFreeDelivery: Math.max(0, 999 - subtotal),
  };
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [itemCount, setItemCount] = useState(0);
  const [pricing, setPricing] = useState(EMPTY_PRICING);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [loading, setLoading] = useState(false);

  const syncFromServerResponse = useCallback((data) => {
    setItems(data.items || []);
    setItemCount(data.itemCount || 0);
    setPricing(data.pricing || EMPTY_PRICING);
    setAvailableCoupons(data.availableCoupons || []);
  }, []);

  const syncFromGuestItems = useCallback((guestItems) => {
    const normalized = guestItems.map((i) => ({
      product: i.product,
      quantity: i.quantity,
      lineTotal: i.product.price * i.quantity,
      inStock: (i.product.stock ?? 10) >= i.quantity,
    }));
    setItems(normalized);
    setItemCount(normalized.reduce((sum, i) => sum + i.quantity, 0));
    setPricing(calculateLocalPricing(normalized));
  }, []);

  const fetchCart = useCallback(async () => {
    if (authLoading) return;
    if (!isAuthenticated) {
      syncFromGuestItems(readGuestCart());
      return;
    }

    setLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const { data } = await api.post('/cart/merge', {
          items: guestItems.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
        });
        localStorage.removeItem(GUEST_CART_KEY);
        syncFromServerResponse(data);
      } else {
        const { data } = await api.get('/cart');
        syncFromServerResponse(data);
      }
    } catch {
      // keep previous state cleanly
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, syncFromGuestItems, syncFromServerResponse]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product || product.stock < 1) {
        showToast('This product is currently out of stock.', 'error');
        return false;
      }

      if (!isAuthenticated) {
        const guest = readGuestCart();
        const existing = guest.find((i) => i.product._id === product._id);
        const nextQty = existing ? existing.quantity + quantity : quantity;
        if (nextQty > product.stock) {
          showToast(`Only ${product.stock} unit(s) available in stock.`, 'error');
          return false;
        }
        if (existing) {
          existing.quantity = Math.min(nextQty, 20);
        } else {
          guest.push({ product, quantity: Math.min(nextQty, 20) });
        }
        writeGuestCart(guest);
        syncFromGuestItems(guest);
        showToast(`Added "${product.name}" to your cart.`);
        return true;
      }

      try {
        const { data } = await api.post('/cart/items', { productId: product._id, quantity });
        syncFromServerResponse(data);
        showToast(data.message || 'Added to cart.');
        return true;
      } catch (error) {
        showToast(getErrorMessage(error), 'error');
        return false;
      }
    },
    [isAuthenticated, showToast, syncFromGuestItems, syncFromServerResponse]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (!isAuthenticated) {
        const guest = readGuestCart();
        const idx = guest.findIndex((i) => i.product._id === productId);
        if (idx === -1) return;
        if (quantity <= 0) {
          guest.splice(idx, 1);
        } else {
          if (quantity > (guest[idx].product.stock ?? 20)) {
            showToast(`Only ${guest[idx].product.stock} unit(s) available in stock.`, 'error');
            return;
          }
          guest[idx].quantity = Math.min(quantity, 20);
        }
        writeGuestCart(guest);
        syncFromGuestItems(guest);
        return;
      }

      try {
        const { data } = await api.put(`/cart/items/${productId}`, { quantity });
        syncFromServerResponse(data);
      } catch (error) {
        showToast(getErrorMessage(error), 'error');
      }
    },
    [isAuthenticated, showToast, syncFromGuestItems, syncFromServerResponse]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        const guest = readGuestCart().filter((i) => i.product._id !== productId);
        writeGuestCart(guest);
        syncFromGuestItems(guest);
        showToast('Item removed from cart.');
        return;
      }

      try {
        const { data } = await api.delete(`/cart/items/${productId}`);
        syncFromServerResponse(data);
        showToast('Item removed from cart.');
      } catch (error) {
        showToast(getErrorMessage(error), 'error');
      }
    },
    [isAuthenticated, showToast, syncFromGuestItems, syncFromServerResponse]
  );

  const applyCoupon = useCallback(
    async (code) => {
      if (!isAuthenticated) {
        showToast('Please sign in to apply promo coupons.', 'info');
        return false;
      }
      try {
        const { data } = await api.post('/cart/coupon', { code });
        syncFromServerResponse(data);
        showToast(data.message || 'Coupon updated.');
        return true;
      } catch (error) {
        showToast(getErrorMessage(error), 'error');
        return false;
      }
    },
    [isAuthenticated, showToast, syncFromServerResponse]
  );

  const clearLocalCartState = useCallback(() => {
    setItems([]);
    setItemCount(0);
    setPricing(EMPTY_PRICING);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        pricing,
        availableCoupons,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        applyCoupon,
        clearLocalCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
