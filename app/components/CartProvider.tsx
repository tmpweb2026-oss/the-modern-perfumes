"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
};

type CartContextType = {
  cartItems: CartItem[];
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem, buyNow?: boolean) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  removeCartItem: (productId: string, size: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const CART_KEY = "modern-perfumes-cart";

function formatPrice(value: number) {
  return `PKR ${Number(value || 0).toLocaleString("en-PK")}`;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      setCartItems(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
    } catch {
      setCartItems([]);
    }

    const syncCart = (event: StorageEvent) => {
      if (event.key === CART_KEY) {
        try {
          setCartItems(JSON.parse(event.newValue || "[]"));
        } catch {
          setCartItems([]);
        }
      }
    };

    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  const persistCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  };

  const openCart = () => {
    try {
      setCartItems(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
    } catch {
      setCartItems([]);
    }
    setCartOpen(true);
  };

  const closeCart = () => setCartOpen(false);

  const addItem = (item: CartItem, buyNow = false) => {
    const existing: CartItem[] = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    const index = existing.findIndex(
      (entry) => entry.productId === item.productId && entry.size === item.size
    );

    if (index >= 0) {
      existing[index].quantity += item.quantity;
      existing[index].subtotal = existing[index].quantity * existing[index].price;
    } else {
      existing.push(item);
    }

    persistCart(existing);

    if (buyNow) {
      router.push("/cart");
    } else {
      setCartOpen(true);
    }
  };

  const updateCartQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity < 1) return;
    const updated = cartItems.map((item) =>
      item.productId === productId && item.size === size
        ? { ...item, quantity, subtotal: item.price * quantity }
        : item
    );
    persistCart(updated);
  };

  const removeCartItem = (productId: string, size: string) => {
    persistCart(cartItems.filter(
      (item) => !(item.productId === productId && item.size === size)
    ));
  };

  const cartSubtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity, 0
  );

  return (
    <CartContext.Provider value={{
      cartItems, cartOpen, openCart, closeCart, addItem,
      updateCartQuantity, removeCartItem,
      clearCart: () => persistCart([])
    }}>
      {children}

      {cartOpen && (
        <div className="fixed inset-0 z-[100]">
          <button
            type="button"
            aria-label="Close shopping cart"
            onClick={closeCart}
            className="absolute inset-0 h-full w-full bg-black/40"
          />

          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl">
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-gray-200 px-4">
              <h2 className="flex items-center gap-2 text-[14px] font-bold text-[#222222]">
                <svg viewBox="0 0 24 24" fill="none" stroke="#B99838" strokeWidth="1.8" className="h-[18px] w-[18px]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l1 13H4L5 8Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
                Shopping Cart ({cartItems.length})
              </h2>
              <button type="button" onClick={closeCart} aria-label="Close" className="text-gray-400 transition hover:text-black">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6">
                  <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
              {cartItems.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-500">Your shopping cart is empty.</p>
              ) : (
                <div className="space-y-5">
                  {cartItems.map((item) => (
                    <div key={`${item.productId}-${item.size}`} className="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-3">
                      <div className="flex h-16 w-16 items-center justify-center bg-[#F7F7F7]">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                        ) : (
                          <span className="text-[10px] text-gray-400">Image</span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link href={`/products/${item.slug}`} onClick={closeCart} className="block truncate text-[12px] font-medium text-[#222222] hover:underline">
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[10px] font-semibold text-[#B18B2E]">
                          {item.name} - {item.size}
                        </p>
                        <div className="mt-3 inline-flex h-[21px] items-center border border-gray-200">
                          <button type="button" onClick={() => updateCartQuantity(item.productId, item.size, item.quantity - 1)} className="flex h-6 w-7 items-center justify-center text-[#071B3A] hover:text-[#C6A15B]" aria-label="Decrease quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" d="M5 12h14" /></svg></button>
                          <span className="min-w-5 text-center text-[10px] font-bold text-[#071B3A]">{item.quantity}</span>
                          <button type="button" onClick={() => updateCartQuantity(item.productId, item.size, item.quantity + 1)} className="flex h-6 w-7 items-center justify-center text-[#071B3A] hover:text-[#C6A15B]" aria-label="Increase quantity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" d="M12 5v14M5 12h14" /></svg></button>
                        </div>
                      </div>

                      <div className="flex min-w-[76px] flex-col items-end justify-between">
                        <button type="button" onClick={() => removeCartItem(item.productId, item.size)} aria-label="Remove product" className="text-gray-300 transition hover:text-red-500">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                          </svg>
                        </button>
                        <span className="whitespace-nowrap text-[12px] font-bold text-[#222222]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-gray-200 px-4 pb-5 pt-4">
              <div className="flex items-center justify-between text-[12px] text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-[#222222]">{formatPrice(cartSubtotal)}</span>
              </div>
              <p className="mt-2 text-[10px] leading-4 text-gray-400">
                Delivery charges are calculated and confirmed via WhatsApp based on parcel weight &amp; city.
              </p>
              <button
                type="button"
                disabled={cartItems.length === 0}
                onClick={() => { closeCart(); router.push("/cart"); }}
                className="mt-4 flex h-11 w-full items-center justify-center gap-3 rounded-md bg-[#071B3A] text-[12px] font-bold text-white transition hover:bg-[#0A2850] disabled:cursor-not-allowed disabled:opacity-50"
              >
                PROCEED TO CHECKOUT
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
              <button type="button" onClick={closeCart} className="mt-3 block w-full text-center text-[11px] text-gray-600 hover:text-black">
                Or Continue Shopping
              </button>
            </div>
          </aside>
        </div>
      )}
    </CartContext.Provider>
  );
}

