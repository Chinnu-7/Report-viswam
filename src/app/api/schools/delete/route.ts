import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const idsString = searchParams.get('ids');
        if (!idsString) return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });

        const ids = idsString.split(',');
        await prisma.school.deleteMany({
            where: { id: { in: ids } }
        });
        return NextResponse.json({ message: 'Deleted successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    }
}
