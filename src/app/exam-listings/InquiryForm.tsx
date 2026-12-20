"use client";

import { useId, useState, type FormEvent } from "react";

export default function InquiryForm({ listingId, address }: {
  listingId: string;
  address: string;
}) {
  const id = useId();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const focus = "focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setPending(true);
    setFeedback("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: listingId,
          inquirer_email: fields.get("email"),
          message: fields.get("message"),
        }),
      });
      if (!response.ok) {
        const result = await response.json();
        setFeedback(result.error ?? "Could not send your inquiry.");
        return;
      }
      form.reset();
      setFeedback("Your inquiry was sent.");
    } catch {
      setFeedback("Could not send your inquiry. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} aria-label={`Inquire about ${address}`} className="space-y-3">
      <label className="block" htmlFor={`${id}-email`}>Your email</label>
      <input id={`${id}-email`} name="email" type="email" required
        className={`w-full rounded border border-slate-500 p-2 ${focus}`} />
      <label className="block" htmlFor={`${id}-message`}>Your message</label>
      <textarea id={`${id}-message`} name="message" required minLength={10} maxLength={2000}
        className={`w-full rounded border border-slate-500 p-2 ${focus}`} />
      <button type="submit" disabled={pending}
        className={`rounded bg-blue-700 px-4 py-2 font-semibold text-white ${focus}`}>
        {pending ? "Sending…" : "Send inquiry"}
      </button>
      <p role="status">{feedback}</p>
    </form>
  );
}
