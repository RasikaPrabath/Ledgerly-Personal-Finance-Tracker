import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { formatMoney, formatCompact } from "@/lib/money";
import { Shield, Lock, KeyRound, Fingerprint, Eye, EyeOff, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PrivacyVaultContextType {
  isVaultEnabled: boolean;
  isLocked: boolean;
  isPrivacyMode: boolean;
  hasPin: boolean;
  biometricAvailable: boolean;
  biometricEnabled: boolean;
  idleTimeout: number; // in minutes (0 = off)
  lockOnTabSwitch: boolean;
  toggleVaultEnabled: (enabled: boolean) => void;
  setPin: (pin: string) => Promise<void>;
  clearPin: () => void;
  verifyPin: (pin: string) => Promise<boolean>;
  toggleBiometrics: (enabled: boolean) => Promise<boolean>;
  togglePrivacyMode: () => void;
  setIdleTimeout: (mins: number) => void;
  setLockOnTabSwitch: (enabled: boolean) => void;
  lockApp: () => void;
  unlockApp: () => void;
  maskValue: (value: string | number, formatter?: () => string) => string;
  formatAmount: (amount: number, currencyCode?: string, compact?: boolean) => string;
}

const PrivacyVaultContext = createContext<PrivacyVaultContextType | null>(null);

const STORAGE_KEYS = {
  VAULT_ENABLED: "ledgerly_vault_enabled",
  PIN_HASH: "ledgerly_vault_pin_hash",
  BIOMETRIC_ENABLED: "ledgerly_vault_bio_enabled",
  IDLE_TIMEOUT: "ledgerly_vault_idle_timeout",
  TAB_SWITCH_LOCK: "ledgerly_vault_tab_switch_lock",
  PRIVACY_MODE: "ledgerly_privacy_mode_enabled",
  BIO_CREDENTIAL_ID: "ledgerly_vault_bio_cred_id",
};

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`ledgerly_salt_${pin}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const PrivacyVaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isVaultEnabled, setIsVaultEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.VAULT_ENABLED) === "true";
  });

  const [hasPin, setHasPin] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem(STORAGE_KEYS.PIN_HASH);
  });

  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED) === "true";
  });

  const [biometricAvailable, setBiometricAvailable] = useState<boolean>(false);

  const [idleTimeout, setIdleTimeoutState] = useState<number>(() => {
    if (typeof window === "undefined") return 5;
    const val = localStorage.getItem(STORAGE_KEYS.IDLE_TIMEOUT);
    return val ? parseInt(val, 10) : 5;
  });

  const [lockOnTabSwitch, setLockOnTabSwitchState] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const val = localStorage.getItem(STORAGE_KEYS.TAB_SWITCH_LOCK);
    return val !== null ? val === "true" : true;
  });

  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.PRIVACY_MODE) === "true";
  });

  const [isLocked, setIsLocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const enabled = localStorage.getItem(STORAGE_KEYS.VAULT_ENABLED) === "true";
    const pin = !!localStorage.getItem(STORAGE_KEYS.PIN_HASH);
    return enabled && pin;
  });

  const [isTabHidden, setIsTabHidden] = useState<boolean>(false);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check WebAuthn Biometric Support
  useEffect(() => {
    if (typeof window !== "undefined" && window.PublicKeyCredential) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((available) => setBiometricAvailable(available))
        .catch(() => setBiometricAvailable(false));
    }
  }, []);

  // Save Settings Handlers
  const toggleVaultEnabled = (enabled: boolean) => {
    setIsVaultEnabled(enabled);
    localStorage.setItem(STORAGE_KEYS.VAULT_ENABLED, String(enabled));
    if (!enabled) {
      setIsLocked(false);
    } else if (hasPin) {
      toast.success("Privacy Vault enabled successfully!");
    } else {
      toast.info("Please set up a Security PIN to enable the Vault.");
    }
  };

  const setPin = async (pin: string) => {
    if (!pin || pin.length < 4) {
      toast.error("PIN must be at least 4 digits.");
      return;
    }
    const hash = await hashPin(pin);
    localStorage.setItem(STORAGE_KEYS.PIN_HASH, hash);
    setHasPin(true);
    setIsVaultEnabled(true);
    localStorage.setItem(STORAGE_KEYS.VAULT_ENABLED, "true");
    toast.success("Security PIN saved & Privacy Vault activated!");
  };

  const clearPin = () => {
    localStorage.removeItem(STORAGE_KEYS.PIN_HASH);
    localStorage.removeItem(STORAGE_KEYS.VAULT_ENABLED);
    localStorage.removeItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
    localStorage.removeItem(STORAGE_KEYS.BIO_CREDENTIAL_ID);
    setHasPin(false);
    setIsVaultEnabled(false);
    setBiometricEnabled(false);
    setIsLocked(false);
    toast.info("Privacy Vault PIN & Security disabled.");
  };

  const verifyPin = async (pin: string): Promise<boolean> => {
    const storedHash = localStorage.getItem(STORAGE_KEYS.PIN_HASH);
    if (!storedHash) return true;
    const inputHash = await hashPin(pin);
    return storedHash === inputHash;
  };

  const toggleBiometrics = async (enabled: boolean): Promise<boolean> => {
    if (enabled) {
      if (!window.PublicKeyCredential || !biometricAvailable) {
        toast.error("Biometric authentication (Touch ID / Face ID / Passkeys) is not available on this device.");
        return false;
      }
      try {
        const challenge = new Uint8Array(32);
        crypto.getRandomValues(challenge);
        const userId = new Uint8Array(16);
        crypto.getRandomValues(userId);

        const credential = (await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: "Ledgerly Finance Vault" },
            user: {
              id: userId,
              name: "ledgerly_user",
              displayName: "Ledgerly User",
            },
            pubKeyCredParams: [
              { alg: -7, type: "public-key" },
              { alg: -257, type: "public-key" },
            ],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
            },
            timeout: 60000,
          },
        })) as PublicKeyCredential;

        if (credential) {
          localStorage.setItem(STORAGE_KEYS.BIO_CREDENTIAL_ID, credential.id);
          localStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, "true");
          setBiometricEnabled(true);
          toast.success("Biometric authentication paired successfully!");
          return true;
        }
      } catch (err: any) {
        console.error("Biometric Pairing Failed", err);
        toast.error(err.message || "Biometric pairing cancelled or failed.");
        return false;
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, "false");
      setBiometricEnabled(false);
      toast.info("Biometrics disabled. PIN security remains active.");
      return true;
    }
    return false;
  };

  const authenticateBiometrics = async (): Promise<boolean> => {
    if (!biometricEnabled || !window.PublicKeyCredential) return false;
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credential = await navigator.credentials.get({
        publicKey: {
          challenge,
          userVerification: "required",
          timeout: 60000,
        },
      });

      if (credential) {
        setIsLocked(false);
        toast.success("Unlocked with Biometrics!");
        return true;
      }
    } catch (err: any) {
      console.warn("Biometric Unlock Failed", err);
    }
    return false;
  };

  const togglePrivacyMode = () => {
    setIsPrivacyMode((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEYS.PRIVACY_MODE, String(next));
      toast(next ? "Privacy Mode ON: Amounts Masked" : "Privacy Mode OFF: Amounts Visible", {
        icon: next ? <EyeOff className="size-4 text-primary" /> : <Eye className="size-4 text-primary" />,
      });
      return next;
    });
  };

  const setIdleTimeout = (mins: number) => {
    setIdleTimeoutState(mins);
    localStorage.setItem(STORAGE_KEYS.IDLE_TIMEOUT, String(mins));
    toast.success(`Auto-lock timeout updated to ${mins === 0 ? "Disabled" : `${mins} min`}.`);
  };

  const setLockOnTabSwitch = (enabled: boolean) => {
    setLockOnTabSwitchState(enabled);
    localStorage.setItem(STORAGE_KEYS.TAB_SWITCH_LOCK, String(enabled));
    toast.success(enabled ? "Auto-lock on Tab Switch enabled." : "Auto-lock on Tab Switch disabled.");
  };

  const lockApp = () => {
    if (isVaultEnabled && hasPin) {
      setIsLocked(true);
    }
  };

  const unlockApp = () => {
    setIsLocked(false);
  };

  // Masking helpers
  const maskValue = useCallback(
    (value: string | number, formatter?: () => string): string => {
      if (isPrivacyMode) return "••••••";
      return formatter ? formatter() : String(value);
    },
    [isPrivacyMode]
  );

  const formatAmount = useCallback(
    (amount: number, currencyCode?: string, compact?: boolean): string => {
      if (isPrivacyMode) return "••••••";
      return compact ? formatCompact(amount, currencyCode) : formatMoney(amount, currencyCode);
    },
    [isPrivacyMode]
  );

  // Idle Timer & Tab Switch Events
  useEffect(() => {
    if (!isVaultEnabled || !hasPin || isLocked) return;

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (idleTimeout > 0) {
        idleTimerRef.current = setTimeout(() => {
          setIsLocked(true);
          toast.info("Vault auto-locked due to inactivity.");
        }, idleTimeout * 60 * 1000);
      }
    };

    resetIdleTimer();

    const activityEvents = ["mousemove", "keydown", "touchstart", "scroll", "click"];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer));

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsTabHidden(true);
        if (lockOnTabSwitch && isVaultEnabled && hasPin) {
          setIsLocked(true);
        }
      } else {
        setIsTabHidden(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isVaultEnabled, hasPin, isLocked, idleTimeout, lockOnTabSwitch]);

  return (
    <PrivacyVaultContext.Provider
      value={{
        isVaultEnabled,
        isLocked,
        isPrivacyMode,
        hasPin,
        biometricAvailable,
        biometricEnabled,
        idleTimeout,
        lockOnTabSwitch,
        toggleVaultEnabled,
        setPin,
        clearPin,
        verifyPin,
        toggleBiometrics,
        togglePrivacyMode,
        setIdleTimeout,
        setLockOnTabSwitch,
        lockApp,
        unlockApp,
        maskValue,
        formatAmount,
      }}
    >
      {/* Background Tab Privacy Mask when hidden */}
      {isTabHidden && isVaultEnabled && (
        <div className="fixed inset-0 z-[99999] bg-background/90 backdrop-blur-3xl flex items-center justify-center p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <Shield className="size-12 text-primary animate-pulse" />
            <h3 className="text-xl font-bold text-foreground">Privacy Shield Active</h3>
            <p className="text-sm text-muted-foreground">Ledgerly data is masked while away.</p>
          </div>
        </div>
      )}

      {children}

      {/* Lock Screen Overlay Modal */}
      {isLocked && isVaultEnabled && hasPin && (
        <LockScreenOverlay
          biometricEnabled={biometricEnabled}
          biometricAvailable={biometricAvailable}
          onAuthenticateBiometrics={authenticateBiometrics}
          onVerifyPin={verifyPin}
          onUnlock={unlockApp}
        />
      )}
    </PrivacyVaultContext.Provider>
  );
};

export function usePrivacyVault() {
  const context = useContext(PrivacyVaultContext);
  if (!context) {
    throw new Error("usePrivacyVault must be used within a PrivacyVaultProvider");
  }
  return context;
}

// Subcomponent: Lock Screen Overlay
function LockScreenOverlay({
  biometricEnabled,
  biometricAvailable,
  onAuthenticateBiometrics,
  onVerifyPin,
  onUnlock,
}: {
  biometricEnabled: boolean;
  biometricAvailable: boolean;
  onAuthenticateBiometrics: () => Promise<boolean>;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onUnlock: () => void;
}) {
  const [pinInput, setPinInput] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  useEffect(() => {
    // Attempt biometric unlock on load if enabled
    if (biometricEnabled && biometricAvailable) {
      onAuthenticateBiometrics();
    }
  }, [biometricEnabled, biometricAvailable]);

  const handleDigit = async (digit: string) => {
    if (pinInput.length >= 6) return;
    const next = pinInput + digit;
    setPinInput(next);
    setError(false);
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPinInput("");
    setError(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pinInput) return;
    setIsVerifying(true);
    const valid = await onVerifyPin(pinInput);
    setIsVerifying(false);

    if (valid) {
      toast.success("App unlocked!");
      onUnlock();
    } else {
      setError(true);
      setPinInput("");
      toast.error("Incorrect PIN. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-background/95 backdrop-blur-2xl flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-sm glass-card border border-border/50 p-8 rounded-3xl shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-20 -right-20 size-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 size-40 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="size-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 shadow-inner">
          <Lock className="size-8 animate-bounce" />
        </div>

        <h2 className="text-2xl font-black text-foreground tracking-tight">Privacy Vault Locked</h2>
        <p className="text-xs text-muted-foreground mt-1 mb-6">Enter your security PIN or use Biometrics to continue</p>

        {/* PIN Indicators */}
        <div className="flex items-center gap-3 mb-6">
          {[0, 1, 2, 3].map((idx) => {
            const filled = pinInput.length > idx;
            return (
              <div
                key={idx}
                className={`size-4 rounded-full transition-all duration-200 border ${
                  error
                    ? "border-destructive bg-destructive/20 animate-shake"
                    : filled
                    ? "bg-primary border-primary scale-110 shadow-sm"
                    : "border-muted-foreground/30 bg-muted/20"
                }`}
              />
            );
          })}
        </div>

        {/* Keypad Form */}
        <form onSubmit={handleSubmit} className="w-full">
          <div className="grid grid-cols-3 gap-3 mb-6 w-full max-w-[240px] mx-auto">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleDigit(num)}
                className="size-14 rounded-full glass-card hover:bg-accent/80 active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center shadow-sm border border-border/40 cursor-pointer"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="size-14 rounded-full glass-card hover:bg-destructive/10 active:scale-95 text-xs font-bold text-muted-foreground transition-all flex items-center justify-center border border-border/40 cursor-pointer"
            >
              C
            </button>
            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="size-14 rounded-full glass-card hover:bg-accent/80 active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center shadow-sm border border-border/40 cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="size-14 rounded-full glass-card hover:bg-accent/80 active:scale-95 text-xs font-bold text-muted-foreground transition-all flex items-center justify-center border border-border/40 cursor-pointer"
            >
              ⌫
            </button>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <Button
              type="submit"
              disabled={isVerifying || pinInput.length < 4}
              className="w-full rounded-full py-6 font-bold text-sm shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              {isVerifying ? "Verifying..." : "Unlock Vault"}
            </Button>

            {biometricEnabled && biometricAvailable && (
              <Button
                type="button"
                variant="outline"
                onClick={onAuthenticateBiometrics}
                className="w-full rounded-full py-5 border-primary/30 text-primary font-semibold text-xs hover:bg-primary/10 gap-2 cursor-pointer mt-1"
              >
                <Fingerprint className="size-4" /> Unlock with Biometrics
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
