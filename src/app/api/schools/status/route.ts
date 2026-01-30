import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id, status } = body;

        // Atomic update for both school and its reports
        const [updated] = await prisma.$transaction([
            prisma.school.update({
                where: { id },
                data: { status },
                include: { reports: true }
            }),
            prisma.report.updateMany({
                where: { schoolId: id },
                data: { status: status.toUpperCase() }
            })
        ]);

        // Trigger n8n if approved
        if (status === 'Approved' && process.env.N8N_WEBHOOK_URL) {
            try {
                const payload = {
                    schoolId: updated.id,
                    schoolName: updated.name,
                    principalEmail: updated.principalEmail,
                    timestamp: new Date().toISOString(),
                    students: updated.reports.map((r: any) => ({
                        id: r.id,
                        name: r.studentName,
                        rollNo: r.rollNo,
                        class: r.class,
                        scores: r.reportData
                    }))
                };

                fetch(process.env.N8N_WEBHOOK_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                }).catch(e => console.error("n8n Trigger Background Error:", e.message));

                console.log(`n8n Trigger sent for school: ${updated.name}`);
            } catch (triggerError) {
                console.error("n8n Trigger Setup Error:", triggerError);
            }
        }

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Status update error:", error);
        return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
    }
}
