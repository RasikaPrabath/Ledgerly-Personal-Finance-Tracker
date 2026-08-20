import { createContext, useContext, useState, type ReactNode } from "react";

interface PrivacyHideContextType {
  isHidden: boolean;
  toggleHide: () => void;
  formatValue: (val: string) => string;
}

const PrivacyHideContext = createContext<PrivacyHideContextType | undefined>(undefined);

const STORAGE_KEY = "ledgerly_hide_amounts";

export function PrivacyHideProvider({ children }: { children: ReactNode }) {
  const [isHidden, setIsHidden] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const toggleHide = () => {
    setIsHidden((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, String(next));
      }
      return next;
    });
  };

  const formatValue = (val: string) => {
    return isHidden ? "••••••" : val;
  };

  return (
    <PrivacyHideContext.Provider value={{ isHidden, toggleHide, formatValue }}>
      {children}
    </PrivacyHideContext.Provider>
  );
}

export function usePrivacyHide() {
  const context = useContext(PrivacyHideContext);
  if (!context) {
    return {
      isHidden: false,
      toggleHide: () => {},
      formatValue: (val: string) => val,
    };
  }
  return context;
}
