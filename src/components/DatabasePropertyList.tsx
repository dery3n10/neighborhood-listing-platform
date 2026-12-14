"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import PropertyCard from "@/components/PropertyCard";

const SAVED_PROPERTIES_KEY = "neighborhood-listing:saved-properties";

function readSavedPropertyIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PROPERTIES_KEY);
    const saved: unknown = raw ? JSON.parse(raw) : [];

    return Array.isArray(saved)
      ? saved.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

const propertyResponseSchema = z.object({
  properties: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      address_line: z.string(),
      city: z.string(),
      state: z.string(),
      zip_code: z.string(),
      price: z.number().nonnegative(),
      bedrooms: z.number().nonnegative(),
      bathrooms: z.number().nonnegative(),
      square_feet: z.number().nonnegative(),
      approval_status: z.literal("approved"),
    }),
  ),
});

type Listing = z.infer<typeof propertyResponseSchema>["properties"][number];

type ListingState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; listings: Listing[] };

export default function DatabasePropertyList() {
  const [state, setState] = useState<ListingState>({ status: "loading" });
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>([]);
  const [storageError, setStorageError] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProperties() {
      try {
        const response = await fetch("/api/properties", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Property request failed");
        }

        const { properties } = propertyResponseSchema.parse(
          await response.json(),
        );

        if (!controller.signal.aborted) {
          setSavedPropertyIds(readSavedPropertyIds());
          setState({ status: "ready", listings: properties });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: "error" });
        }
      }
    }

    void loadProperties();
    return () => controller.abort();
  }, [retryCount]);

  function toggleFavorite(propertyId: string) {
    const nextIds = savedPropertyIds.includes(propertyId)
      ? savedPropertyIds.filter((id) => id !== propertyId)
      : [...savedPropertyIds, propertyId];

    setSavedPropertyIds(nextIds);

    try {
      window.localStorage.setItem(SAVED_PROPERTIES_KEY, JSON.stringify(nextIds));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  if (state.status === "loading") {
    return <p className="mt-6" role="status">Loading properties…</p>;
  }

  if (state.status === "error") {
    return (
      <div className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4">
        <p role="alert" className="text-red-900">
          Could not load properties right now. You can try again without
          refreshing the page.
        </p>
        <button
          type="button"
          className="mt-3 rounded-lg bg-red-800 px-4 py-2 font-semibold text-white hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
          onClick={() => {
            setState({ status: "loading" });
            setRetryCount((count) => count + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (state.listings.length === 0) {
    return <p className="mt-6">No approved properties are available yet.</p>;
  }

  const visibleListings = showSavedOnly
    ? state.listings.filter((listing) => savedPropertyIds.includes(listing.id))
    : state.listings;

  return (
    <>
      <label className="mt-6 inline-flex items-center gap-2 font-medium text-slate-900">
        <input
          type="checkbox"
          checked={showSavedOnly}
          onChange={(event) => setShowSavedOnly(event.target.checked)}
          className="h-4 w-4 accent-blue-700"
        />
        Saved only
      </label>

      {storageError && (
        <p className="mt-3 text-red-700" role="status">
          Browser storage is unavailable. Your latest favorite changes may not
          survive a refresh.
        </p>
      )}

      {visibleListings.length === 0 ? (
        <p className="mt-4 text-slate-600" role="status">
          You haven’t saved any properties yet. Uncheck Saved only to browse
          available properties.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleListings.map((listing, index) => (
            <PropertyCard
              key={listing.id}
              priority={index === 0}
              isFavorite={savedPropertyIds.includes(listing.id)}
              onToggleFavorite={() => toggleFavorite(listing.id)}
              property={{
                id: listing.id,
                title: listing.title,
                streetAddress: listing.address_line,
                city: listing.city,
                state: listing.state,
                zipCode: listing.zip_code,
                price: listing.price,
                bedrooms: listing.bedrooms,
                bathrooms: listing.bathrooms,
                squareFootage: listing.square_feet,
                imageSrc: "/images/property-placeholder.svg",
                imageAlt: `Property at ${listing.address_line}`,
                detailsUrl: `/properties/${listing.id}`,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
