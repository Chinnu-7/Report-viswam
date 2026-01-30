import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { join } from 'path';
import { readFile } from 'fs/promises';
import * as XLSX from 'xlsx';
import ReportClient from '@/app/report/[schoolId]/ReportClient';

// Server Component for Next.js 15+
export default async function ReportPage({ params }: { params: Promise<{ schoolId: string }> }) {
    const { schoolId } = await params;

    const school = await prisma.school.findUnique({
        where: { id: schoolId },
        include: {
            reports: true
        }
    });

    if (!school) {
        return notFound();
    }

    // Sanitize data for Client Component (Fix serialization error for Dates/Classes)
    const sanitizedSchool = JSON.parse(JSON.stringify(school));

    return <ReportClient school={sanitizedSchool} data={sanitizedSchool.reports} />;
}
