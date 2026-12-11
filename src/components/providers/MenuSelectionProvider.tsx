"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { FoodItem, FoodSuggestion, SelectedMenuItem } from "@/lib/types";

const MENU_STORAGE_KEY = "as_events_selected_menu_v1";
const SUGGESTIONS_STORAGE_KEY = "as_events_food_suggestions_v1";
const PACKAGE_STORAGE_KEY = "as_events_selected_package_v1";

interface MenuSelectionContextValue {
  selectedItems: SelectedMenuItem[];
  suggestions: FoodSuggestion[];
  selectedPackageName: string | null;
  hydrated: boolean;
  addItem: (item: FoodItem) => void;
  removeItem: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  isSelected: (itemId: number) => boolean;
  getQuantity: (itemId: number) => number;
  clearMenu: () => void;
  addSuggestion: (suggestion: Omit<FoodSuggestion, "id">) => void;
  removeSuggestion: (id: string) => void;
  clearSuggestions: () => void;
  setSelectedPackageName: (name: string | null) => void;
  totalSelectedCount: number;
  totalUnitsCount: number;
  pricedEstimatedTotal: number;
  hasPricedItems: boolean;
  hasUnpricedItems: boolean;
}

const MenuSelectionContext = createContext<MenuSelectionContextValue | null>(
  null
);

export function MenuSelectionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedItems, setSelectedItems] = useState<SelectedMenuItem[]>([]);
  const [suggestions, setSuggestions] = useState<FoodSuggestion[]>([]);
  const [selectedPackageName, setSelectedPackageNameState] = useState<
    string | null
  >(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const rawMenu = window.localStorage.getItem(MENU_STORAGE_KEY);
        if (rawMenu) {
          const parsed = JSON.parse(rawMenu) as SelectedMenuItem[];
          if (Array.isArray(parsed)) setSelectedItems(parsed);
        }
        const rawSuggestions = window.localStorage.getItem(
          SUGGESTIONS_STORAGE_KEY
        );
        if (rawSuggestions) {
          const parsedSug = JSON.parse(rawSuggestions) as FoodSuggestion[];
          if (Array.isArray(parsedSug)) setSuggestions(parsedSug);
        }
        const rawPkg = window.localStorage.getItem(PACKAGE_STORAGE_KEY);
        if (rawPkg) {
          setSelectedPackageNameState(rawPkg);
        }
      } catch {
        // Ignore corrupted local storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        MENU_STORAGE_KEY,
        JSON.stringify(selectedItems)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        SUGGESTIONS_STORAGE_KEY,
        JSON.stringify(suggestions)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [suggestions, hydrated]);

  const setSelectedPackageName = useCallback((name: string | null) => {
    setSelectedPackageNameState(name);
    try {
      if (name) {
        window.localStorage.setItem(PACKAGE_STORAGE_KEY, name);
      } else {
        window.localStorage.removeItem(PACKAGE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const addItem = useCallback((item: FoodItem) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          categorySlug: item.categorySlug,
          categoryName: item.categoryName || item.categorySlug,
          imageUrl: item.imageUrl,
          price: item.price,
          unitLabel: item.unitLabel,
          isVeg: item.isVeg,
          quantity: 1,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((itemId: number) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: number, quantity: number) => {
    if (quantity <= 0) {
      setSelectedItems((prev) => prev.filter((i) => i.id !== itemId));
      return;
    }
    setSelectedItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  }, []);

  const isSelected = useCallback(
    (itemId: number) => selectedItems.some((i) => i.id === itemId),
    [selectedItems]
  );

  const getQuantity = useCallback(
    (itemId: number) =>
      selectedItems.find((i) => i.id === itemId)?.quantity ?? 0,
    [selectedItems]
  );

  const clearMenu = useCallback(() => {
    setSelectedItems([]);
  }, []);

  const addSuggestion = useCallback(
    (suggestion: Omit<FoodSuggestion, "id">) => {
      const id = `sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setSuggestions((prev) => [...prev, { ...suggestion, id }]);
    },
    []
  );

  const removeSuggestion = useCallback((id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  const metrics = useMemo(() => {
    let totalUnitsCount = 0;
    let pricedEstimatedTotal = 0;
    let hasPricedItems = false;
    let hasUnpricedItems = false;

    for (const item of selectedItems) {
      totalUnitsCount += item.quantity;
      if (typeof item.price === "number" && Number.isFinite(item.price)) {
        hasPricedItems = true;
        pricedEstimatedTotal += item.price * item.quantity;
      } else {
        hasUnpricedItems = true;
      }
    }

    return {
      totalSelectedCount: selectedItems.length,
      totalUnitsCount,
      pricedEstimatedTotal,
      hasPricedItems,
      hasUnpricedItems,
    };
  }, [selectedItems]);

  const value = useMemo<MenuSelectionContextValue>(
    () => ({
      selectedItems,
      suggestions,
      selectedPackageName,
      hydrated,
      addItem,
      removeItem,
      updateQuantity,
      isSelected,
      getQuantity,
      clearMenu,
      addSuggestion,
      removeSuggestion,
      clearSuggestions,
      setSelectedPackageName,
      ...metrics,
    }),
    [
      selectedItems,
      suggestions,
      selectedPackageName,
      hydrated,
      addItem,
      removeItem,
      updateQuantity,
      isSelected,
      getQuantity,
      clearMenu,
      addSuggestion,
      removeSuggestion,
      clearSuggestions,
      setSelectedPackageName,
      metrics,
    ]
  );

  return (
    <MenuSelectionContext.Provider value={value}>
      {children}
    </MenuSelectionContext.Provider>
  );
}

export function useMenuSelection() {
  const ctx = useContext(MenuSelectionContext);
  if (!ctx) {
    throw new Error(
      "useMenuSelection must be used inside MenuSelectionProvider"
    );
  }
  return ctx;
}
