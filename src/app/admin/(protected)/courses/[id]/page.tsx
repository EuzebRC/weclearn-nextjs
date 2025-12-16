import CourseEditor from '@/components/admin/CourseEditor';
import { getCourseById } from '@/lib/courses';

export const dynamic = 'force-dynamic';

export default async function AdminCourseEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === 'new';
  const existing = !isNew ? getCourseById(Number(id)) : null;

  const initial = existing ?? {
    title: '',
    slug: '',
    description: '',
    category: 'General',
    level: 'Beginner',
    is_paid: 0,
    price_cents: 0,
    currency: 'RWF',
    status: 'draft',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">{isNew ? 'New course' : 'Edit course'}</h1>
      <p className="mt-2 text-sm text-slate-600">
        Description will automatically appear when editing and on the public course page.
      </p>

      <div className="mt-6">
        <CourseEditor initial={initial as any} />
      </div>
    </div>
  );
}
