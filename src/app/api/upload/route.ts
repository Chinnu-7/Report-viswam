import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import * as XLSX from 'xlsx';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const schoolId = formData.get('schoolId') as string;

        if (!file || !schoolId) {
            return NextResponse.json({ error: 'Missing file or schoolId' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // 1. Save File
        const uploadDir = join(process.cwd(), 'public', 'uploads');
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        const fileName = `${Date.now()}-${file.name}`;
        const filePath = join(uploadDir, fileName);
        await writeFile(filePath, buffer);

        // 2. Parse Excel Logic (Ported from Legacy)
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

        const reportsToCreate = [];

        // Skip headers (Row 0: LO, Row 1: Q-Headers). Data starts at index 2.
        for (let i = 2; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length === 0 || !row[0]) continue;

            const rollNo = String(row[0] || '').trim();
            const studentName = String(row[2] || '').trim();
            const className = String(row[3] || '').trim();

            if (!rollNo || !studentName) continue;

            const mapScores = (dataSlice: any[], prefix: string) => {
                const scores: any = {};
                dataSlice.forEach((val, idx) => {
                    scores[`${prefix}${idx + 1}`] = Number(val) || 0;
                });
                return scores;
            };

            // Indices ported from legacy debug: Maths (7-21), Science (23-37), English (40-54)
            const mathsRaw = row.slice(7, 22);
            const scienceRaw = row.slice(23, 38);
            const englishRaw = row.slice(40, 55);

            const maths = mapScores(mathsRaw, 'M');
            const science = mapScores(scienceRaw, 'S');
            const english = mapScores(englishRaw, 'E');

            const sumValues = (obj: any) => Object.values(obj).reduce((a: any, b: any) => a + (Number(b) || 0), 0);

            reportsToCreate.push({
                rollNo,
                studentName,
                class: className,
                schoolId: schoolId,
                status: 'PENDING',
                reportData: {
                    maths, english, science,
                    maths_score: sumValues(maths),
                    english_score: sumValues(english),
                    science_score: sumValues(science)
                }
            });
        }

        // 3. Transactions: Bulk create reports and update school status
        await prisma.$transaction([
            // Delete old reports for this school if any (re-upload)
            prisma.report.deleteMany({ where: { schoolId } }),
            // Bulk create new ones
            prisma.report.createMany({ data: reportsToCreate }),
            // Update school
            prisma.school.update({
                where: { id: schoolId },
                data: {
                    fileName,
                    status: 'Pending',
                    uploadDate: new Date()
                }
            })
        ]);

        return NextResponse.json({
            message: `Successfully uploaded and parsed ${reportsToCreate.length} students`,
            fileName
        });
    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: 'Upload failed', details: error.message }, { status: 500 });
    }
}
