import { createUserSupabaseClient } from "@/lib/supabaseServer";
import InquiryForm from "./InquiryForm";

export const dynamic = "force-dynamic";

async function loadListings() {
  const supabase = createUserSupabaseClient();
  const { data, error } = await supabase
    .from("properties")
    .select("id,address,price,bedrooms,bathrooms,square_feet,property_sponsors(sponsors(name,tier))")
    .eq("status", "approved");

  if (error) throw error;
  return data;
}

export default async function ExamListingsPage() {
  const listings = await loadListings().catch(() => null);

  return (
    <main className="mx-auto max-w-7xl p-6 text-slate-900">
      <h1 className="text-3xl font-bold">Available properties</h1>
      {listings === null && <p role="alert">Listings are temporarily unavailable.</p>}
      {listings?.length === 0 && <p>No approved listings are available.</p>}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {listings?.map((listing) => (
          <article key={listing.id} className="rounded-xl border border-slate-300 bg-white p-5">
            <header>
              <h2 className="text-xl font-bold">{listing.address}</h2>
              <p>${Number(listing.price).toLocaleString("en-US")}</p>
            </header>
            <ul className="my-3">
              <li>{listing.bedrooms} bedrooms</li>
              <li>{listing.bathrooms} bathrooms</li>
              <li>{listing.square_feet} square feet</li>
            </ul>
            <ul className="mb-4" aria-label="Active sponsors">
              {listing.property_sponsors.flatMap(({ sponsors }) =>
                Array.isArray(sponsors) ? sponsors : sponsors ? [sponsors] : [],
              ).map((sponsor) => (
                <li key={sponsor.name}>{sponsor.name} ({sponsor.tier})</li>
              ))}
            </ul>
            <InquiryForm listingId={listing.id} address={listing.address} />
          </article>
        ))}
      </div>
    </main>
  );
}
