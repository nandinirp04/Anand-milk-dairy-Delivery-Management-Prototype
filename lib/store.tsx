"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  deliveries as initialDeliveries,
  drivers as initialDrivers,
  routes,
  shops,
  type Delivery,
  type DeliveryStatus,
  type Driver,
  type Shop,
} from "@/lib/mock-data";

type AuthRole = "admin" | "driver";

type DairyStore = {
  drivers: Driver[];
  shops: Shop[];
  routes: typeof routes;
  deliveries: Delivery[];
  selectedDriverId: string;
  authRole: AuthRole | null;
  isAuthReady: boolean;
  selectDriver: (driverId: string) => void;
  signInAdmin: (email: string, password: string) => boolean;
  signInDriver: (driverId: string, pin: string) => boolean;
  signOut: () => void;
  startDuty: (driverId: string) => void;
  endDuty: (driverId: string) => void;
  updateDeliveryStatus: (deliveryId: string, status: DeliveryStatus) => void;
  addDriver: (driver: Pick<Driver, "name" | "phone" | "routeId">) => void;
  addShop: (shop: Omit<Shop, "id">) => void;
  resetPrototype: () => void;
};

const DairyContext = createContext<DairyStore | null>(null);
const STORAGE_KEY = "aanand-dairy-prototype-v1";
const AUTH_STORAGE_KEY = "aanand-dairy-auth-v1";
const ADMIN_EMAIL = "admin@aananddairy.com";
const ADMIN_PASSWORD = "admin123";
const DRIVER_PIN = "1234";

type PersistedState = {
  drivers: Driver[];
  shops: Shop[];
  deliveries: Delivery[];
  selectedDriverId: string;
};

type PersistedAuth = {
  authRole: AuthRole | null;
  selectedDriverId: string;
};

const nowLabel = () =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date());

export function DairyProvider({ children }: { children: ReactNode }) {
  const [drivers, setDrivers] = useState(initialDrivers);
  const [shopList, setShopList] = useState(shops);
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [selectedDriverId, setSelectedDriverId] = useState(initialDrivers[0]?.id ?? "");
  const [authRole, setAuthRole] = useState<AuthRole | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    try {
      const savedState = window.localStorage.getItem(STORAGE_KEY);
      const savedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);

      if (savedState) {
        const parsedState = JSON.parse(savedState) as Partial<PersistedState>;

        if (parsedState.drivers?.length) {
          setDrivers(parsedState.drivers);
        }

        if (parsedState.shops?.length) {
          setShopList(parsedState.shops);
        }

        if (parsedState.deliveries?.length) {
          setDeliveries(parsedState.deliveries);
        }

        if (parsedState.selectedDriverId) {
          setSelectedDriverId(parsedState.selectedDriverId);
        }
      }

      if (savedAuth) {
        const parsedAuth = JSON.parse(savedAuth) as Partial<PersistedAuth>;

        if (parsedAuth.authRole === "admin" || parsedAuth.authRole === "driver") {
          setAuthRole(parsedAuth.authRole);
        }

        if (parsedAuth.selectedDriverId) {
          setSelectedDriverId(parsedAuth.selectedDriverId);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setIsAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const stateToSave: PersistedState = {
      drivers,
      shops: shopList,
      deliveries,
      selectedDriverId,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [deliveries, drivers, selectedDriverId, shopList]);

  useEffect(() => {
    const stateToSave: PersistedAuth = {
      authRole,
      selectedDriverId,
    };

    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(stateToSave));
  }, [authRole, selectedDriverId]);

  const signInAdmin = useCallback((email: string, password: string) => {
    const isValid =
      email.trim().toLowerCase() === ADMIN_EMAIL && password.trim() === ADMIN_PASSWORD;

    if (isValid) {
      setAuthRole("admin");
    }

    return isValid;
  }, []);

  const signInDriver = useCallback((driverId: string, pin: string) => {
    const isValid = drivers.some((driver) => driver.id === driverId) && pin.trim() === DRIVER_PIN;

    if (isValid) {
      setSelectedDriverId(driverId);
      setAuthRole("driver");
    }

    return isValid;
  }, [drivers]);

  const signOut = useCallback(() => {
    setAuthRole(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const startDuty = useCallback((driverId: string) => {
    setDrivers((currentDrivers) =>
      currentDrivers.map((driver) =>
        driver.id === driverId
          ? { ...driver, dutyStatus: "On Duty", startedAt: nowLabel(), endedAt: undefined }
          : driver,
      ),
    );
  }, []);

  const endDuty = useCallback((driverId: string) => {
    setDrivers((currentDrivers) =>
      currentDrivers.map((driver) =>
        driver.id === driverId
          ? { ...driver, dutyStatus: "Completed", endedAt: nowLabel() }
          : driver,
      ),
    );
  }, []);

  const updateDeliveryStatus = useCallback((deliveryId: string, status: DeliveryStatus) => {
    setDeliveries((currentDeliveries) =>
      currentDeliveries.map((delivery) =>
        delivery.id === deliveryId
          ? {
              ...delivery,
              status,
              updatedAt: status === "Pending" ? undefined : nowLabel(),
              note: status === "Issue" ? delivery.note ?? "Needs admin follow-up" : delivery.note,
            }
          : delivery,
      ),
    );
  }, []);

  const addDriver = useCallback((driver: Pick<Driver, "name" | "phone" | "routeId">) => {
    const newDriver: Driver = {
      ...driver,
      id: `drv-${Date.now()}`,
      dutyStatus: "Off Duty",
    };

    setDrivers((currentDrivers) => [...currentDrivers, newDriver]);
  }, []);

  const addShop = useCallback((shop: Omit<Shop, "id">) => {
    setShopList((currentShops) => [...currentShops, { ...shop, id: `shop-${Date.now()}` }]);
  }, []);

  const resetPrototype = useCallback(() => {
    setDrivers(initialDrivers);
    setShopList(shops);
    setDeliveries(initialDeliveries);
    setSelectedDriverId(initialDrivers[0]?.id ?? "");
    setAuthRole(null);
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      drivers,
      shops: shopList,
      routes,
      deliveries,
      selectedDriverId,
      authRole,
      isAuthReady,
      selectDriver: setSelectedDriverId,
      signInAdmin,
      signInDriver,
      signOut,
      startDuty,
      endDuty,
      updateDeliveryStatus,
      addDriver,
      addShop,
      resetPrototype,
    }),
    [
      addDriver,
      addShop,
      deliveries,
      drivers,
      endDuty,
      authRole,
      isAuthReady,
      resetPrototype,
      selectedDriverId,
      signInAdmin,
      signInDriver,
      signOut,
      shopList,
      startDuty,
      updateDeliveryStatus,
    ],
  );

  return <DairyContext.Provider value={value}>{children}</DairyContext.Provider>;
}

export function useDairyStore() {
  const value = useContext(DairyContext);

  if (!value) {
    throw new Error("useDairyStore must be used inside DairyProvider");
  }

  return value;
}
