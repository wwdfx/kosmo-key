import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItemType =
  | "producto"
  | "programa"
  | "terapia"
  | "servicio"
  | "course";

export interface CartItem {
  itemType: CartItemType;
  itemId: string;
  title: string;
  subtitle?: string;
  priceEur: number;
  image?: string;
  quantity: number;
}

interface CheckoutOptions {
  customerName?: string;
  customerEmail?: string;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalEur: number;
  isCartOpen: boolean;
  isCheckingOut: boolean;
  checkoutError: string | null;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }, openDrawer?: boolean) => void;
  updateQuantity: (itemType: CartItemType, itemId: string, quantity: number) => void;
  removeItem: (itemType: CartItemType, itemId: string) => void;
  clearCart: () => void;
  startCheckout: (options?: CheckoutOptions) => Promise<void>;
}

const STORAGE_KEY = "kosmokey_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const totalCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const totalEur = useMemo(
    () => items.reduce((acc, item) => acc + item.priceEur * item.quantity, 0),
    [items]
  );

  function openCart() {
    setCheckoutError(null);
    setIsCartOpen(true);
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  function addItem(
    incoming: Omit<CartItem, "quantity"> & { quantity?: number },
    openDrawer = true
  ) {
    const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.itemType === incoming.itemType && i.itemId === incoming.itemId
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + qtyToAdd,
        };
        return updated;
      }
      return [
        ...prev,
        {
          itemType: incoming.itemType,
          itemId: incoming.itemId,
          title: incoming.title,
          subtitle: incoming.subtitle,
          priceEur: incoming.priceEur,
          image: incoming.image,
          quantity: qtyToAdd,
        },
      ];
    });
    setCheckoutError(null);
    if (openDrawer) {
      setIsCartOpen(true);
    }
  }

  function updateQuantity(
    itemType: CartItemType,
    itemId: string,
    quantity: number
  ) {
    if (quantity <= 0) {
      removeItem(itemType, itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.itemType === itemType && item.itemId === itemId
          ? { ...item, quantity }
          : item
      )
    );
  }

  function removeItem(itemType: CartItemType, itemId: string) {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.itemType === itemType && item.itemId === itemId)
      )
    );
  }

  function clearCart() {
    setItems([]);
  }

  async function startCheckout(options?: CheckoutOptions) {
    if (items.length === 0) return;
    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const origin = window.location.origin;
      const res = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: options?.customerName?.trim() || undefined,
          customerEmail: options?.customerEmail?.trim() || undefined,
          items: items.map((item) => ({
            itemType: item.itemType,
            itemId: item.itemId,
            quantity: item.quantity,
          })),
          successUrl: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${origin}/checkout/cancel`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo iniciar el proceso de pago.");
      }

      if (data?.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : "Error de conexión al iniciar el pago."
      );
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalEur,
        isCartOpen,
        isCheckingOut,
        checkoutError,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        startCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}
