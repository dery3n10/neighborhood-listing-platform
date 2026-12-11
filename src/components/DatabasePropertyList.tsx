"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import PropertyCard from "@/components/PropertyCard";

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
  }, []);

  if (state.status === "loading") {
    return <p className="mt-6" role="status">Loading properties…</p>;
  }

  if (state.status === "error") {
    return (
      <p className="mt-6 text-red-700" role="alert">
        Could not load properties. Please refresh the page to try again.
      </p>
    );
  }

  if (state.listings.length === 0) {
    return <p className="mt-6">No approved properties are available yet.</p>;
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {state.listings.map((listing, index) => (
        <PropertyCard
          key={listing.id}
          priority={index === 0}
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
  );
}
