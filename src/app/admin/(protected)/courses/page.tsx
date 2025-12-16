import Link from 'next/link';
import { listCoursesAdmin } from '@/lib/courses';

export default function AdminCourses() {
  const courses = listCoursesAdmin();

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create and edit courses. The description you enter here will appear on the course detail page.
          </p>
        </div>
        <Link href="/admin/courses/new" className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
          + New course
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-4 py-3">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-xs text-slate-500">/{c.slug}</div>
                </td>
                <td className="px-4 py-3">{c.category}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    {c.status}
                  </span>
                </td>
                <td className="px-4 py-3">{c.is_paid ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/courses/${c.id}`} className="rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-slate-600" colSpan={5}>
                  No courses yet. Create your first course.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
