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

  const priceLabel = paid
    ? loggedIn
      ? `${course.currency} ${(course.price_cents / 100).toLocaleString()}`
      : 'Price locked'
    : 'Free';

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="text-xs font-semibold text-slate-500">{course.category} • {course.level}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{course.title}</h1>

          <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
            {course.description || 'Course description coming soon.'}
          </div>

          <div className="mt-6 rounded-3xl border bg-white p-5">
            <h2 className="text-lg font-bold">What you’ll learn</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
              <li>Core concepts and exam-ready practice</li>
              <li>Projects and real-world examples</li>
              <li>Support from trainers and community</li>
            </ul>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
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
                <p className="text-xs text-slate-500">
                  Payments can be activated later from Admin → Payments.
                </p>
              </div>
            ) : null}
          </div>

          {paid && loggedIn && !paymentsActive && (
            <PaidCourseLeadForm courseId={course.id} courseTitle={course.title} />
          )}

          <div className="rounded-3xl border bg-white p-5">
            <p className="text-sm font-semibold">Need help?</p>
            <p className="mt-1 text-sm text-slate-600">Reach out and we’ll guide you to the right certification.</p>
            <Link href="/contact" className="mt-4 inline-flex rounded-full border px-4 py-2 text-sm font-semibold">
              Contact us
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
