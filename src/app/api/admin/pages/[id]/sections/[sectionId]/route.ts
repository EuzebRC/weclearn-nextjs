export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';

// DELETE /api/admin/pages/[id]/sections/[sectionId] - delete a section belonging to a page
export async function DELETE(req: any, { params }: any) {
  const { sectionId } = await params;
  try {
    await localDb.deleteSection(sectionId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
