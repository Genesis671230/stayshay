"use client";

import { useState } from "react";
import { trackLead } from "./analytics";
import { FormSuccess, WaInstead } from "./form-success";
import { PhoneField } from "./phone-field";

const field = "mt-1.5 w-full rounded-[12px] border border-line bg-white px-3.5 py-3 text-[16px] focus:border-brand focus:outline-none";

export function AgencyForm() {
  const [f, setF] = useState({ name: "", contact: "", areas: "", homes: "", feedUrl: "", website: "" });
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const bad = (k: string) => errors[k] && <span role="alert" className="mt-1 block text-[14px] font-normal text-[#b3380c]">{errors[k]}</span>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/agencies", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, phone }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null;
    setBusy(false);
    if (j?.ok) {
      setSent(true);
      trackLead("partner", { partner_type: "agency" });
    } else setErrors(j?.errors ?? { phone: "Could not send. Please use WhatsApp." });
  };

  if (sent)
    return (
      <FormSuccess id="join" title="Thank you" wa={`Hi Stayshay, this is ${f.contact} from ${f.name}. I just asked to list our homes.`} cta="Message us on WhatsApp" kind="partner" label={`agency ${f.name}`}>
        We write to you on WhatsApp, agree the share, and send your private link.
      </FormSuccess>
    );
  return (
    <form id="join" data-form="agency" noValidate onSubmit={submit} className="grid scroll-mt-24 gap-4 rounded-[20px] bg-white p-5 ring-1 ring-line md:p-6">
      <h2 className="text-[22px] font-bold">List your homes</h2>
      <label className="block text-[14.5px] font-semibold">Agency name<input value={f.name} onChange={set("name")} autoComplete="organization" className={field} />{bad("name")}</label>
      <label className="block text-[14.5px] font-semibold">Your name<input value={f.contact} onChange={set("contact")} autoComplete="name" className={field} />{bad("contact")}</label>
      <label className="block text-[14.5px] font-semibold">WhatsApp number<PhoneField value={phone} onChange={setPhone} className="mt-1.5" />{bad("phone")}</label>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <label className="block text-[14.5px] font-semibold">Areas<input value={f.areas} onChange={set("areas")} placeholder="Deira, JVC, Marina" className={field} /></label>
        <label className="block text-[14.5px] font-semibold">Homes free now<input value={f.homes} onChange={set("homes")} inputMode="numeric" className={field} /></label>
      </div>
      <label className="block text-[14.5px] font-semibold">XML link, if you have one<input value={f.feedUrl} onChange={set("feedUrl")} inputMode="url" placeholder="https://" className={field} />{bad("feedUrl")}<span className="mt-1 block text-[14px] font-normal text-ink-2">The same file you send to the property portals.</span></label>
      <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} className="hidden" aria-hidden />
      <button disabled={busy} className="h-[52px] rounded-[12px] bg-brand text-[16px] font-bold text-white hover:bg-brand-deep disabled:opacity-60">{busy ? "Sending…" : "Send"}</button>
      <WaInstead text="Hi Stayshay, I work at an agency and want to list our homes." kind="partner" label="agency form" />
    </form>
  );
}
