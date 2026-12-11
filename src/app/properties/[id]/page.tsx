import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { z } from "zod";
import PropertySponsorCard from "@/components/PropertySponsorCard";
import {
  selectSponsor,
  SPONSOR_RADIUS_MILES,
} from "@/lib/select-sponsor";

const candidatesSchema = z.array(
  z.object({
    campaign_id: z.uuid(),
    sponsor_id: z.uuid(),
    sponsor_name: z.string(),
    tier: z.enum(["Silver", "Gold", "Platinum"]),
    distance_miles: z.number().nonnegative(),
    impressions_count: z.number().int().nonnegative(),
  }),
);

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("The property database is not configured.");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id,title,city,state,zip_code")
    .eq("id", id)
    .eq("approval_status", "approved")
    .maybeSingle();

  if (propertyError) throw new Error("Could not load this property.");
  if (!property) notFound();

  const { data, error } = await supabase.rpc("get_eligible_sponsors", {
    p_property_id: property.id,
    p_placement: "property_detail",
  });

  const candidates = candidatesSchema.safeParse(data);
  const sponsor =
    !error && candidates.success
      ? selectSponsor(
          { maxDistanceMiles: SPONSOR_RADIUS_MILES },
          candidates.data,
        )
      : null;

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-6 py-12">
      <header>
        <h1 className="text-3xl font-bold">{property.title}</h1>
        <p>{property.city}, {property.state} {property.zip_code}</p>
      </header>

      {sponsor ? (
        <PropertySponsorCard
          key={`${property.id}:${sponsor.campaign_id}`}
          propertyId={property.id}
          campaignId={sponsor.campaign_id}
          sponsorName={sponsor.sponsor_name}
        />
      ) : (
        <aside
          aria-labelledby="neighborhood-resources"
          className="rounded-lg border p-5"
        >
          <h2 id="neighborhood-resources" className="text-xl font-bold">
            Neighborhood resources
          </h2>
          <p>Explore local community resources for this neighborhood.</p>
        </aside>
      )}
    </main>
  );
}
