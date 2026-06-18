// ================================================================
// FILE: AuthContext.tsx — Quản lý trạng thái đăng nhập và giỏ hàng toàn cục
// ================================================================

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
    CartItem, Product,
    User,
    addToCart,
    clearCart,
    fetchCartByUserId,
    removeFromCart,
    updateCartQuantity,
} from '../components/database';

type AuthContextType = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isLoggedIn: boolean;
  cartItems: CartItem[];
  cartCount: number;
  pendingProduct: Product | null;
  setPendingProduct: (p: Product | null) => void;
  loadCart: () => void;
  addToCartContext: (productId: number, quantity: number) => void;
  updateCartContext: (productId: number, quantity: number) => void;
  removeFromCartContext: (productId: number) => void;
  clearCartContext: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => {},
  logout: () => {},
  isLoggedIn: false,
  cartItems: [],
  cartCount: 0,
  pendingProduct: null,
  setPendingProduct: () => {},
  loadCart: () => {},
  addToCartContext: () => {},
  updateCartContext: () => {},
  removeFromCartContext: () => {},
  clearCartContext: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);

  const loadCartForUser = useCallback(async (currentUser: User | null) => {
    if (currentUser) {
      const items = await fetchCartByUserId(currentUser.id);
      setCartItems(items);
    } else {
      setCartItems([]);
    }
  }, []);

  useEffect(() => {
    loadCartForUser(user);
  }, [user, loadCartForUser]);

  const login = (u: User) => setUser(u);

  const logout = () => {
    setUser(null);
    setCartItems([]);
    setPendingProduct(null);
  };

  const loadCart = () => loadCartForUser(user);

  const addToCartContext = (productId: number, quantity: number) => {
    if (!user) return;
    addToCart(user.id, productId, quantity).then(() => loadCartForUser(user));
  };

  const updateCartContext = (productId: number, quantity: number) => {
    if (!user) return;
    updateCartQuantity(user.id, productId, quantity).then(() => loadCartForUser(user));
  };

  const removeFromCartContext = (productId: number) => {
    if (!user) return;
    removeFromCart(user.id, productId).then(() => loadCartForUser(user));
  };

  const clearCartContext = () => {
    if (!user) return;
    clearCart(user.id).then(() => loadCartForUser(user));
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoggedIn: !!user,
        cartItems,
        cartCount,
        pendingProduct,
        setPendingProduct,
        loadCart,
        addToCartContext,
        updateCartContext,
        removeFromCartContext,
        clearCartContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
