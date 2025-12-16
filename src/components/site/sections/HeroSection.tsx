import Link from 'next/link';

export default function HeroSection(props: {
  headline: string;
  subheadline: string;
  primaryText: string;
  primaryHref: string;
  secondaryText: string;
  secondaryHref: string;
}) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(700px_circle_at_20%_10%,rgba(59,130,246,0.18),transparent),radial-gradient(700px_circle_at_80%_30%,rgba(99,102,241,0.15),transparent)]" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {props.headline}
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
              {props.subheadline}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={props.primaryHref} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:opacity-90">
                {props.primaryText}
              </Link>
              <Link href={props.secondaryHref} className="rounded-full border px-6 py-3 text-sm font-semibold hover:bg-white">
                {props.secondaryText}
              </Link>
            </div>
            <div className="mt-6 text-sm text-slate-500">
              Unlock pricing by logging in. Free courses can be enrolled immediately.
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border bg-white p-6 shadow-lg">
              <p className="text-sm font-semibold text-slate-500">Explore categories</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {['PMI', 'CIPS', 'Cloud', 'IELTS', 'HR', 'Data'].map((x) => (
                  <div key={x} className="rounded-2xl border bg-slate-50 px-4 py-3 font-semibold">
                    {x}
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-slate-900 p-4 text-white">
                <p className="text-sm font-semibold">Apple-like smooth transitions</p>
                <p className="mt-1 text-sm text-white/80">Fast, responsive, and modern UI.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
