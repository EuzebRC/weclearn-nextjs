import { auth } from '@/auth';
import Link from 'next/link';
import { getCourseBySlug } from '@/lib/courses';
import { isPaymentsActive } from '@/lib/payments';
import PaidCourseLeadForm from '@/components/site/PaidCourseLeadForm';

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course || course.status !== 'published') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-bold">Course not found</h1>
        <p className="mt-2 text-sm text-slate-600">This course is not available.</p>
        <Link href="/courses" className="mt-6 inline-flex rounded-full border px-4 py-2 text-sm font-semibold">
          Back to courses
        </Link>
      </div>
    );
  }

  const session = await auth();
  const loggedIn = !!session?.user;

  const paymentsActive = isPaymentsActive();
  const paid = !!course.is_paid;

  const amount = course.price_cents / 100;
  const formattedPrice = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
  const priceLabel = paid
    ? loggedIn
      ? `${course.currency} ${formattedPrice}`
      : 'Price locked'
    : 'Free';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <div className="rounded-3xl border bg-white p-6 shadow-sm">
          {course.video_intro ? (
            (() => {
              const raw = String(course.video_intro).trim();
              const lower = raw.toLowerCase();
              const isFile = raw.startsWith('/uploads') || /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/.test(lower);

              function toEmbed(src: string) {
                try {
                  const u = new URL(src);
                  if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
                    return `https://www.youtube.com/embed/${u.searchParams.get('v')}?rel=0`;
                  }
                  if (u.hostname === 'youtu.be') {
                    const id = u.pathname.split('/').filter(Boolean)[0];
                    return id ? `https://www.youtube.com/embed/${id}?rel=0` : src;
                  }
                  if (u.hostname.includes('vimeo.com')) {
                    const id = u.pathname.split('/').filter(Boolean)[0];
                    return id ? `https://player.vimeo.com/video/${id}` : src;
                  }
                } catch (e) {
                  // not a valid URL
                }
                return src;
              }

              if (!raw) return null;

              // If admin saved raw iframe markup, render it as-is
              if (raw.includes('<iframe')) {
                return (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl" dangerouslySetInnerHTML={{ __html: raw }} />
                );
              }

              if (isFile) {
                return (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl">
                    <video
                      src={raw}
                      className="h-full w-full object-cover"
                      controls
                    />
                  </div>
                );
              }

              const embedSrc = toEmbed(raw);
              return (
                <div className="aspect-video w-full overflow-hidden rounded-2xl">
                  <iframe
                    src={embedSrc}
                    title={course.title}
                    className="h-full w-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              );
            })()
          ) : (
            <div className="h-52 w-full overflow-hidden rounded-2xl bg-slate-100 flex items-center justify-center">
              <img src={course.image_profile || '/logo/logo.png'} alt="profile" className="h-36 w-36 rounded-full object-cover" />
            </div>
          )}

          <div className="mt-6 rounded-2xl bg-slate-50 p-6">
            <h3 className="text-lg font-bold">Course Overview</h3>
            <p className="mt-3 text-sm text-slate-700">{course.description_long || course.description}</p>
          </div>

          {course.skills && course.skills.length > 0 && (
            <div className="mt-6 rounded-2xl p-6 bg-white border">
              <h3 className="text-lg font-bold">Skills Covered</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {course.skills.map((s, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-1 h-3 w-3 rounded-full bg-sky-500" />
                    <div className="text-sm text-slate-700">{s}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-600">{course.category} • {course.level}</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{course.title}</h2>
              </div>
              <img src={course.image_profile || '/logo/logo.png'} alt="profile" className="h-16 w-16 rounded-full object-cover" />
            </div>

            <div className="mt-4">
              <p className="text-sm text-slate-700">{course.description_short}</p>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-600">Price</p>
                <p className="rounded-full bg-slate-50 px-3 py-1 text-sm font-bold text-slate-900">{priceLabel}</p>
              </div>

              {!loggedIn && paid && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Price is locked. <Link href="/account/login" className="font-semibold underline">Log in</Link> to view the price.
                </div>
              )}

              {(!paid || (paid && loggedIn && paymentsActive)) ? (
                <div className="mt-4 space-y-2">
                  <button className="w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:opacity-90">
                    {paid ? 'Proceed to payment' : 'Enroll for free'}
                  </button>
                  <p className="text-xs text-slate-500">Payments can be activated later from Admin → Payments.</p>
                </div>
              ) : null}
            </div>

            {paid && loggedIn && !paymentsActive && (
              <div className="mt-4">
                <PaidCourseLeadForm courseId={course.id} courseTitle={course.title} />
              </div>
            )}

            <div className="mt-6">
              <Link href="/contact" className="inline-flex w-full justify-center rounded-full border px-4 py-3 text-sm font-semibold">Contact us</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
