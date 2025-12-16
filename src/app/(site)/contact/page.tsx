export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">Contact</h1>
      <p className="mt-3 text-sm text-slate-600">
        Send us a message and we’ll respond quickly.
      </p>

      <div className="mt-8 rounded-3xl border bg-white p-6 shadow-sm">
        <form className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="Full name" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            <input placeholder="Email" type="email" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
          <textarea rows={4} placeholder="Message" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
          <button type="button" className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white">
            Send
          </button>
          <p className="text-xs text-slate-500">
            (Demo form — in production this can send email or save to the database.)
          </p>
        </form>
      </div>
    </div>
  );
}
