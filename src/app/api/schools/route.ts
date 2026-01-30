import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const schools = await prisma.school.findMany({
            orderBy: { uploadDate: 'desc' }
        });
        return NextResponse.json(schools);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch schools' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, principalEmail } = body;
        const school = await prisma.school.create({
            data: { name, principalEmail }
        });
        return NextResponse.json(school);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create school' }, { status: 500 });
    }
}
