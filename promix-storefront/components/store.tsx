"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "@/lib/types";
import type { ProductLite } from "@/lib/product";

const CART_KEY = "promix.cart.v1";
const COMPARE_KEY = "promix.compare.v1";
const MAX_COMPARE = 3;

interface Store {
  lines: CartLine[];
  count: number;
  subtotal: number | null;
  add: (line: Omit<CartLine, "key" | "quantity">, quantity?: number) => void;
  setQty: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  justAdded: string | null;
  quickAdd: ProductLite | null;
  setQuickAdd: (p: ProductLite | null) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  compare: string[];
  toggleCompare: (handle: string) => void;
  compareFull: boolean;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider missing");
  return s;
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAdd, setQuickAdd] = useState<ProductLite | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  useEffect(() => {
    setLines(read<CartLine[]>(CART_KEY, []));
    setCompare(read<string[]>(COMPARE_KEY, []));
    setReady(true);
    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setLines(read<CartLine[]>(CART_KEY, []));
      if (e.key === COMPARE_KEY) setCompare(read<string[]>(COMPARE_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compare));
    } catch {}
  }, [lines, compare, ready]);

  const add = useCallback<Store["add"]>((line, quantity = 1) => {
    const key = `${line.handle}::${line.variantId ?? line.variantTitle}`;
    setLines((prev) => {
      const hit = prev.find((l) => l.key === key);
      if (hit) return prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l));
      return [...prev, { ...line, key, quantity }];
    });
    setJustAdded(key);
    setQuickAdd(null);
    setCartOpen(true);
    window.setTimeout(() => setJustAdded((k) => (k === key ? null : k)), 2600);
  }, []);

  const setQty = useCallback<Store["setQty"]>((key, quantity) => {
    setLines((prev) => (quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(99, quantity) } : l))));
  }, []);
  const remove = useCallback<Store["remove"]>((key) => setLines((prev) => prev.filter((l) => l.key !== key)), []);

  const toggleCompare = useCallback((handle: string) => {
    setCompare((prev) => (prev.includes(handle) ? prev.filter((h) => h !== handle) : prev.length >= MAX_COMPARE ? prev : [...prev, handle]));
  }, []);

  const value = useMemo<Store>(() => {
    const count = lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = lines.length && lines.every((l) => l.price != null) ? lines.reduce((n, l) => n + (l.price as number) * l.quantity, 0) : null;
    return { lines, count, subtotal, add, setQty, remove, cartOpen, setCartOpen, justAdded, quickAdd, setQuickAdd, searchOpen, setSearchOpen, compare, toggleCompare, compareFull: compare.length >= MAX_COMPARE };
  }, [lines, add, setQty, remove, cartOpen, justAdded, quickAdd, searchOpen, compare, toggleCompare]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
