"use client";

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MapPinned, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { RouteMap } from "@/app/components/shared/RouteMap";
import { RouteCard } from "@/app/components/shared/RouteCard";
import { BackButton } from "@/app/components/ui/BackButton";
import { FilterDropdown } from "@/app/components/ui/FilterDropdown";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import type { DeliveryOrderItem, DeliveryStop, Shop } from "@/app/types";
import {
  addStopWorkflow,
  createRouteWorkflow,
  deleteRouteWorkflow,
  removeStopWorkflow,
  reorderStopsWorkflow,
  updateRouteDriverWorkflow,
} from "@/src/application/workflows/admin-workflow";
import { getRouteStops } from "@/src/lib/selectors";

function SortableStopCard({
  stop,
  shop,
  items,
  onRemove,
}: {
  stop: DeliveryStop;
  shop?: Shop;
  items: DeliveryOrderItem[];
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: stop.stopId });

  return (
    <article
      className="rounded-xl border border-dairy-line bg-white p-3.5 shadow-sm"
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-black text-blue-700">Stop #{stop.sequence}</p>
          <h3 className="mt-1 text-lg font-black text-dairy-ink">{shop?.name ?? stop.shopId}</h3>
          <p className="mt-1 text-xs font-semibold text-dairy-muted">
            {shop?.location} - ETA {stop.etaMinutes || "Now"} min
          </p>
          <p className="mt-1 text-xs font-bold text-dairy-muted">
            {stop.distanceFromPreviousKm} km from previous
          </p>
        </div>
        <button
          className="min-h-9 rounded-lg border border-dairy-line px-3 text-xs font-black text-dairy-muted"
          type="button"
          {...attributes}
          {...listeners}
        >
          Drag
        </button>
      </div>
      <div className="mt-3 grid gap-2 rounded-lg bg-dairy-wash p-3">
        {items.map((item, index) => (
          <div className="flex items-center justify-between gap-3 text-sm" key={`${stop.stopId}-${item.name}-${index}`}>
            <span className="font-bold text-dairy-ink">{item.name}</span>
            <span className="font-black text-dairy-muted">{item.qty} {item.unit ?? ""}</span>
          </div>
        ))}
      </div>
      <button className="mt-3 min-h-10 w-full rounded-lg border border-red-200 text-sm font-black text-red-600" onClick={onRemove} type="button">
        Remove Stop
      </button>
    </article>
  );
}

export default function AdminRoutesPage() {
  const { routes, stops, search, setSearch } = useRouteStore();
  const drivers = useDriverStore((state) => state.drivers);
  const shops = useShopStore((state) => state.shops);
  const orders = useOrderStore((state) => state.orders);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const [routeName, setRouteName] = useState("");
  const [driverId, setDriverId] = useState(drivers[0]?.driverId ?? "");
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.routeId ?? "");
  const [shopId, setShopId] = useState(shops[0]?.shopId ?? "");
  const [stopItems, setStopItems] = useState<DeliveryOrderItem[]>([
    { name: "Milk Packet", qty: 10, unit: "L" },
  ]);
  const productOptions = ["Milk Packet", "Curd", "Paneer", "Taak", "Ghee"];
  const unitOptions = ["L", "kg", "crates", "trays", "packets"];

  const filteredRoutes = useMemo(
    () => routes.filter((route) => route.name.toLowerCase().includes(search.toLowerCase())),
    [routes, search],
  );
  const selectedRoute = routes.find((route) => route.routeId === selectedRouteId) ?? routes[0];
  const selectedStops = selectedRoute ? getRouteStops(stops, selectedRoute.routeId) : [];

  function createRoute() {
    if (!routeName.trim() || !driverId) return;
    const routeId = createRouteWorkflow({ name: routeName.trim(), driverId });
    setSelectedRouteId(routeId);
    setRouteName("");
  }

  function changeDriver(routeId: string, nextDriverId: string) {
    updateRouteDriverWorkflow(routeId, nextDriverId);
  }

  function createStop() {
    if (!selectedRoute || !shopId) return;
    const items = stopItems
      .map((item) => ({ name: item.name.trim(), qty: Number(item.qty) || 0, unit: item.unit?.trim() || "unit" }))
      .filter((item) => item.name && item.qty > 0);
    if (!items.length) return;
    const qty = items.reduce((sum, item) => sum + item.qty, 0);
    addStopWorkflow(selectedRoute.routeId, { shopId, quantity: qty, items });
  }

  function updateStopItem(index: number, updates: Partial<DeliveryOrderItem>) {
    setStopItems((items) =>
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...updates } : item,
      ),
    );
  }

  function changeStopShop(nextShopId: string) {
    setShopId(nextShopId);
    const shop = shops.find((item) => item.shopId === nextShopId);
    if (shop?.orderItems?.length) {
      setStopItems(shop.orderItems);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!selectedRoute || !over || active.id === over.id) return;
    const oldIndex = selectedStops.findIndex((stop) => stop.stopId === active.id);
    const newIndex = selectedStops.findIndex((stop) => stop.stopId === over.id);
    const nextStops = arrayMove(selectedStops, oldIndex, newIndex);
    reorderStopsWorkflow(selectedRoute.routeId, nextStops.map((stop) => stop.stopId));
  }

  return (
    <AdminShell description="Card-based route control" title="Routes">
      <BackButton />
      <section className="grid gap-3 xl:grid-cols-[0.8fr_1.2fr]">
        <article className="panel p-4">
          <h2 className="font-bold">Create Route</h2>
          <div className="mt-4 grid gap-3">
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setRouteName(event.target.value)} placeholder="Route name" value={routeName} />
            <FilterDropdown onChange={setDriverId} options={drivers.map((driver) => driver.driverId)} value={driverId} />
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white" onClick={createRoute} type="button">
              <Plus aria-hidden="true" size={17} />
              Create Route
            </button>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="font-bold">Add Stop</h2>
          <div className="mt-4 grid gap-3">
            <FilterDropdown onChange={setSelectedRouteId} options={routes.map((route) => route.routeId)} value={selectedRoute?.routeId ?? ""} />
            <FilterDropdown onChange={changeStopShop} options={shops.map((shop) => shop.shopId)} value={shopId} />
            <div className="grid gap-2 rounded-lg border border-dairy-line p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-dairy-ink">Stop Items</p>
                <button className="rounded-lg border border-dairy-line px-3 py-2 text-xs font-bold text-dairy-ink" onClick={() => setStopItems((items) => [...items, { name: "Milk Packet", qty: 1, unit: "L" }])} type="button">
                  Add Item
                </button>
              </div>
              {stopItems.map((item, index) => (
                <div className="grid gap-2 md:grid-cols-[1fr_90px_120px_auto]" key={index}>
                  <select className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateStopItem(index, { name: event.target.value })} value={item.name}>
                    {productOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                  <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateStopItem(index, { qty: Number(event.target.value) })} placeholder="Qty" type="number" value={item.qty} />
                  <select className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateStopItem(index, { unit: event.target.value })} value={item.unit ?? "unit"}>
                    {unitOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                  <button className="min-h-11 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-600" onClick={() => setStopItems((items) => items.filter((_, itemIndex) => itemIndex !== index))} type="button">
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button className="min-h-11 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white" onClick={createStop} type="button">
              Add Stop
            </button>
          </div>
        </article>
      </section>

      <section className="mt-4 grid gap-3 xl:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SearchBar onChange={setSearch} placeholder="Search routes" value={search} />
          <div className="mt-4 grid gap-4">
            {filteredRoutes.map((route) => (
              <button className="text-left" key={route.routeId} onClick={() => setSelectedRouteId(route.routeId)} type="button">
                <RouteCard route={route} />
              </button>
            ))}
          </div>
        </div>

        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">{selectedRoute?.name ?? "Select route"}</h2>
              {selectedRoute ? <StatusBadge status={selectedRoute.status} /> : null}
            </div>
            {selectedRoute ? (
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-600"
                onClick={() => {
                  deleteRouteWorkflow(selectedRoute.routeId);
                  setSelectedRouteId(routes.find((route) => route.routeId !== selectedRoute.routeId)?.routeId ?? "");
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" size={16} />
                Delete
              </button>
            ) : null}
          </div>
          {selectedRoute ? (
            <div className="mt-5">
              <ProgressBar value={selectedRoute.progress} />
              <a
                className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-black text-white hover:bg-blue-700"
                href={`https://www.google.com/maps/dir/?api=1&waypoints=${selectedStops
                  .map((stop) => {
                    const shop = shops.find((item) => item.shopId === stop.shopId);
                    return shop ? `${shop.lat},${shop.lng}` : "";
                  })
                  .filter(Boolean)
                  .join("|")}`}
                rel="noreferrer"
                target="_blank"
              >
                <MapPinned aria-hidden="true" size={16} />
                Open Full Route
              </a>
              <label className="mt-5 grid gap-2 text-sm font-semibold">
                Assign driver
                <FilterDropdown onChange={(value) => changeDriver(selectedRoute.routeId, value)} options={drivers.map((driver) => driver.driverId)} value={selectedRoute.driverId} />
              </label>
              <div className="mt-4">
                <RouteMap currentStopId={selectedRoute.nextStopId} shops={shops} stops={selectedStops} />
              </div>
              <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} sensors={sensors}>
                <SortableContext items={selectedStops.map((stop) => stop.stopId)} strategy={verticalListSortingStrategy}>
                  <div className="mt-4 grid gap-3">
                    {selectedStops.map((stop) => {
                      const shop = shops.find((item) => item.shopId === stop.shopId);
                      const stopOrders = orders.filter((order) => order.stopId === stop.stopId);
                      const items = stop.items?.length ? stop.items : stopOrders.flatMap((order) => order.items);
                      return (
                        <SortableStopCard
                          items={items}
                          key={stop.stopId}
                          onRemove={() => {
                            removeStopWorkflow(selectedRoute.routeId, stop.stopId);
                          }}
                          shop={shop}
                          stop={stop}
                        />
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          ) : null}
        </article>
      </section>
    </AdminShell>
  );
}
