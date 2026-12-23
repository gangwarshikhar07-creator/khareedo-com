import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = useCallback(
    (productId) => products.some((item) => item._id === productId),
    [products]
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        showToast('Please sign in to save items to your wishlist.', 'info');
        return false;
      }

      try {
        const { data } = await api.post(`/wishlist/${productId}/toggle`);
        setProducts(data.products || []);
        showToast(data.message || 'Wishlist updated.');
        return true;
      } catch (error) {
        showToast(getErrorMessage(error), 'error');
        return false;
      }
    },
    [isAuthenticated, showToast]
  );

  return (
    <WishlistContext.Provider
      value={{
        products,
        count: products.length,
        loading,
        fetchWishlist,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
