import Link from 'next/link';

export default function CTASection(props: {
  title: string;
  body: string;
  buttonText: string;
  buttonHref: string;
}) {
  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-3xl border bg-slate-900 px-6 py-10 text-white sm:px-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-2xl font-bold">{props.title}</h3>
              <p className="mt-2 max-w-xl text-sm text-white/80">{props.body}</p>
            </div>
            <Link href={props.buttonHref} className="inline-flex justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:opacity-90">
              {props.buttonText}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
