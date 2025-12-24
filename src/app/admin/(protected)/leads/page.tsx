import Link from 'next/link';
import { getDb } from '@/lib/db';

export default async function AdminLeadsPage() {
  const db = getDb();
  const leads = db
    .prepare(
      `
      SELECT
        l.id,
        l.course_id,
        l.user_id,
        l.name,
        l.email,
        l.phone,
        l.message,
        l.created_at,
        c.title as course_title
      FROM course_leads l
      LEFT JOIN courses c ON c.id = l.course_id
      ORDER BY l.created_at DESC
      `
    )
    .all() as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Leads</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            When payments are disabled, paid courses collect leads so you can contact learners later.
          </p>
        </div>
        <Link
          href="/admin/courses"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          View courses
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-600 dark:text-slate-300">
                    No leads yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{l.course_title ?? `Course #${l.course_id}`}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{l.name}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{l.email}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{l.phone ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <span className="line-clamp-2 max-w-[360px]">{l.message ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {new Date(l.created_at).toLocaleString('en-US')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
