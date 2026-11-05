import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "./AuthContext";
import { toast } from "react-toastify";

const StoreContext = createContext();

const GUEST_CART_KEY = "blinkit_guest_cart";

export default function Context({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState(() => {
    // If not logged in, load from guest localStorage
    if (!localStorage.getItem("blinkitToken")) {
      try {
        const saved = localStorage.getItem(GUEST_CART_KEY);
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const cartLoaded = useRef(false);
  const isClearing = useRef(false);
  const syncTimeoutRef = useRef(null);

  // 1. Load cart from backend when token changes (or guest cart if logged out)
  useEffect(() => {
    if (!token) {
      // Guest mode
      try {
        const saved = localStorage.getItem(GUEST_CART_KEY);
        setCart(saved ? JSON.parse(saved) : []);
      } catch {
        setCart([]);
      }
      cartLoaded.current = true;
      return;
    }

    // User is logged in: fetch cart from server
    cartLoaded.current = false;
    apiRequest("/cart", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (data) => {
        const serverItems = (data.items || [])
          .filter((item) => item.product)
          .map((item) => ({
            ...item.product,
            cartQuantity: item.quantity,
          }));

        // Check if there was any guest cart to merge
        let guestItems = [];
        try {
          const saved = localStorage.getItem(GUEST_CART_KEY);
          if (saved) guestItems = JSON.parse(saved);
        } catch {
          guestItems = [];
        }

        if (guestItems.length > 0) {
          // Merge guest items with server items
          const mergedMap = new Map();
          for (const item of serverItems) {
            mergedMap.set(item.productId, item);
          }
          for (const item of guestItems) {
            if (mergedMap.has(item.productId)) {
              mergedMap.get(item.productId).cartQuantity += item.cartQuantity || 1;
            } else {
              mergedMap.set(item.productId, item);
            }
          }
          const merged = Array.from(mergedMap.values());
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(merged);

          // Sync merged cart to server
          await apiRequest("/cart", {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              items: merged.map((i) => ({ productId: i.productId, quantity: i.cartQuantity })),
            }),
          }).catch(console.error);
        } else {
          setCart(serverItems);
        }
      })
      .catch(() => {})
      .finally(() => {
        cartLoaded.current = true;
      });
  }, [token]);

  // 2. Sync cart changes
  useEffect(() => {
    if (!cartLoaded.current) return;

    if (isClearing.current) {
      isClearing.current = false;
      return;
    }

    if (!token) {
      // Persist guest cart
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
      return;
    }

    // Debounce server updates to prevent hammering on rapid +/- clicks
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    syncTimeoutRef.current = setTimeout(() => {
      apiRequest("/cart", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.cartQuantity,
          })),
        }),
      }).catch(console.error);
    }, 400);

    return () => {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    };
  }, [cart, token]);

  function addToCart(payload) {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === payload.productId);
      if (existingItem) {
        return prevCart.map((item) =>
          item.productId === payload.productId
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...payload, cartQuantity: 1 }];
    });
    toast.success(`🛒 "${payload.name}" added to cart!`, { autoClose: 1800 });
  }

  function increaseQuantity(productId) {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.productId === productId
          ? { ...item, cartQuantity: item.cartQuantity + 1 }
          : item
      )
    );
  }

  function decreaseQuantity(productId) {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.productId === productId
            ? { ...item, cartQuantity: item.cartQuantity - 1 }
            : item
        )
        .filter((item) => item.cartQuantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
    toast.warn("Item removed from cart", { autoClose: 1500 });
  }

  function clearCart() {
    isClearing.current = true;
    setCart([]);
    localStorage.removeItem(GUEST_CART_KEY);
    if (token) {
      apiRequest("/cart/clear", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(console.error);
    }
    toast.info("Cart has been cleared", { autoClose: 1500 });
  }

  const cartCount = cart.reduce((sum, item) => sum + (item.cartQuantity || 1), 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.cartQuantity || 1),
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export { StoreContext };
