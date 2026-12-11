"use client";

import { useEffect, useRef } from "react";

type Props = {
  propertyId: string;
  campaignId: string;
  sponsorName: string;
};

export default function PropertySponsorCard({
  propertyId,
  campaignId,
  sponsorName,
}: Props) {
  const cardRef = useRef<HTMLElement>(null);
  const sentRef = useRef(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (sentRef.current || !entries.some(
          (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5,
        )) return;

        sentRef.current = true;
        observer.disconnect();

        void fetch(`/api/properties/${propertyId}/sponsor-impression`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: crypto.randomUUID(), campaignId }),
          keepalive: true,
        }).catch(() => {
          // A tracking failure should not disrupt the property page.
        });
      },
      { threshold: 0.5 },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [propertyId, campaignId]);

  return (
    <aside
      ref={cardRef}
      aria-labelledby="sponsor-disclosure"
      className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-slate-900"
    >
      <p id="sponsor-disclosure" className="font-semibold">
        Sponsored Partner
      </p>
      <h2 className="text-xl font-bold">{sponsorName}</h2>
      <a
        href={`/api/properties/${propertyId}/sponsor-click?campaign=${campaignId}`}
        aria-labelledby="sponsor-disclosure sponsor-link-text"
        className="mt-3 inline-block font-semibold text-blue-800 underline"
      >
        <span id="sponsor-link-text">Visit {sponsorName}</span>
      </a>
    </aside>
  );
}
