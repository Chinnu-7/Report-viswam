'use client';

import React from 'react';
import { Printer, ArrowLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList, PieChart, Pie } from 'recharts';
import Link from 'next/link';

type Report = {
    id: string;
    studentName: string;
    rollNo: string;
    class: string;
    status: string;
    reportData: any;
};

type School = {
    id: string;
    name: string;
    principalEmail: string;
    uploadDate: string;
    status: string;
    fileName?: string;
};

export default function ReportClient({ school, data: students }: { school: School; data: Report[] }) {
    const primaryColor = '#1e3a8a'; // Navy Blue
    const accentColor = '#dc2626'; // Red

    if (!students || students.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
                <p className="text-slate-500">No student data available for this school.</p>
                <Link href="/admin" className="text-indigo-600 hover:underline flex items-center">
                    <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
                </Link>
            </div>
        );
    }

    const handlePrint = () => window.print();

    // Mapping logic
    const studentData = students.map(s => {
        const d = typeof s.reportData === 'string' ? JSON.parse(s.reportData) : s.reportData;
        return {
            name: s.studentName,
            grade: s.class || '7',
            eng: d?.english_score || 0,
            math: d?.maths_score || 0,
            sci: d?.science_score || 0,
            rollNo: s.rollNo
        };
    });

    const calculateAverage = (subjectKey: 'eng' | 'math' | 'sci') => {
        const total = studentData.reduce((acc, curr) => acc + curr[subjectKey], 0);
        return Math.round(total / studentData.length);
    };

    const chartData = [
        { name: 'English', score: calculateAverage('eng'), color: '#4338ca' },
        { name: 'Maths', score: calculateAverage('math'), color: '#15803d' },
        { name: 'Science', score: calculateAverage('sci'), color: '#b45309' }
    ];

    const renderTopicList = (items: string[], isStrength = false) => (
        <div className="mb-2">
            <h5 className={`text-[11px] font-bold mb-2 flex items-center gap-1.5 ${isStrength ? 'text-green-700' : 'text-amber-700'}`}>
                {isStrength ? '✅ Strengths' : '⚠️ Areas for Improvement'}
            </h5>
            <ul className="m-0 pl-4 text-[10px] text-slate-600 list-disc">
                {items.map((item, idx) => {
                    const [text, score] = item.split(/[-:]/);
                    return (
                        <li key={idx} className="mb-1">
                            {text} {score && <span className="font-bold">{score}</span>}
                        </li>
                    );
                })}
            </ul>
        </div>
    );

    // Static Analysis Data (as per legacy requested code)
    const analysis = {
        eng: { s: ["Vocabulary - 85%", "Grammar - 80%"], i: ["Inferences - 33%", "Adjectives - 40%"] },
        math: { s: ["Arithmetic - 92%", "Data - 88%"], i: ["Equations - 67%", "Fractions - 50%"] },
        sci: { s: ["Substances - 85%", "Magnets - 80%"], i: ["Animals - 50%", "Water - 45%"] }
    };

    return (
        <div className="report-wrapper bg-[#525659] py-8 min-h-screen flex flex-col items-center gap-8 font-sans">
            <style>{`
                @media print {
                    @page { size: A4; margin: 0; }
                    body { margin: 0; -webkit-print-color-adjust: exact; }
                    .no-print { display: none !important; }
                    .report-wrapper { padding: 0 !important; background-color: white !important; display: block !important; gap: 0 !important; }
                    .page { box-shadow: none !important; margin: 0 !important; width: 210mm !important; height: 297mm !important; overflow: hidden !important; page-break-after: always; }
                    .page:last-child { page-break-after: auto; }
                }
            `}</style>

            {/* PAGE 1: OVERVIEW */}
            <div className="page bg-white p-[10mm] w-[210mm] h-[297mm] shadow-2xl relative text-slate-800 flex flex-col">
                <header className="border-b-2 border-[#1e3a8a] pb-3 mb-6 relative">
                    <div className="flex gap-2 absolute top-0 right-0 no-print">
                        <Link href="/admin">
                            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-600 border border-slate-200 rounded-md text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm">
                                <ArrowLeft size={14} /> Back
                            </button>
                        </Link>
                        <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-bold hover:bg-indigo-700 transition-colors shadow-md">
                            <Printer size={14} /> Print Report
                        </button>
                    </div>

                    <div className="flex items-center justify-center gap-4 mb-2">
                        <img src="/assets/fdr-logo-new.png" alt="FDR" className="h-[18mm] object-contain" />
                        <h1 className="m-0 text-[#1e3a8a] text-xl font-bold uppercase tracking-tight">
                            Foundation for Democratic Reforms <span className="text-[#dc2626]">(FDR)</span>
                        </h1>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <h2 className="text-lg font-bold text-slate-600">SCHOOL PERFORMANCE REPORT</h2>
                        <div className="flex gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">
                            <span>School: {school.name}</span>
                            <span className="text-slate-200">|</span>
                            <span>Assessment: Sodhana 1</span>
                            <span className="text-slate-200">|</span>
                            <span>Date: {new Date(school.uploadDate).toLocaleDateString()}</span>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-12 gap-6 mb-8 mt-2">
                    <div className="col-span-4 bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center flex flex-col justify-center">
                        <h3 className="text-xs font-black text-[#1e3a8a] uppercase mb-4 tracking-widest">Attendance</h3>
                        <div className="h-28 w-full relative flex flex-col items-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={[{ value: 100 }]} cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius={55} outerRadius={75} fill="#1e3a8a" stroke="none" dataKey="value" />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute bottom-2">
                                <span className="text-2xl font-black text-[#1e3a8a]">100%</span>
                                <div className="text-[8px] text-slate-400 font-bold uppercase">Present</div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-6">
                            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100">
                                <div className="text-sm font-black text-slate-700">{studentData.length}</div>
                                <div className="text-[7px] text-slate-400 font-bold uppercase">Registered</div>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100">
                                <div className="text-sm font-black text-slate-700">{studentData.length}</div>
                                <div className="text-[7px] text-slate-400 font-bold uppercase">Participated</div>
                            </div>
                        </div>
                    </div>

                    <div className="col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-xs font-black text-[#1e3a8a] uppercase mb-4 tracking-widest">Subject Comparison</h3>
                        <div className="h-44">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                                    <YAxis domain={[0, 100]} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                                    <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={50}>
                                        <LabelList dataKey="score" position="top" formatter={(v: any) => `${v}%`} fontSize={11} fontWeight="black" />
                                        {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <h3 className="text-xs font-black text-[#1e3a8a] uppercase mb-4 tracking-widest flex items-center gap-2">
                        <span className="w-8 h-[2px] bg-[#1e3a8a]"></span> Performance Analysis
                    </h3>
                    <div className="grid grid-cols-3 gap-6">
                        {[
                            { key: 'eng', label: 'English', color: '#4338ca' },
                            { key: 'math', label: 'Mathematics', color: '#15803d' },
                            { key: 'sci', label: 'Science', color: '#b45309' }
                        ].map((sub) => (
                            <div key={sub.key} className="flex flex-col bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm">
                                <div className="h-1" style={{ backgroundColor: sub.color }}></div>
                                <div className="p-4 bg-slate-50/50 flex-1">
                                    <span className="text-[9px] font-black uppercase tracking-widest mb-3 block" style={{ color: sub.color }}>{sub.label}</span>
                                    {renderTopicList((analysis as any)[sub.key].s, true)}
                                    <div className="h-3"></div>
                                    {renderTopicList((analysis as any)[sub.key].i, false)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <footer className="mt-auto pt-6 border-t border-slate-100 flex justify-between items-center bg-white">
                    <div className="flex flex-col items-start gap-1">
                        <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Assessment Partner</span>
                        <img src="/assets/NSF logo 2.jpeg" alt="NSF" className="h-[20mm] object-contain opacity-80" />
                    </div>
                    <span className="text-[9px] text-slate-200 font-black">PAGE 01</span>
                    <div className="flex flex-col items-end gap-1">
                        <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Implementation Partner</span>
                        <img src="/assets/Viswam.png" alt="Viswam" className="h-[15mm] object-contain grayscale opacity-60" />
                    </div>
                </footer>
            </div>

            {/* PAGE 2: STUDENT DATA */}
            <div className="page bg-white p-[10mm] w-[210mm] h-[297mm] shadow-2xl relative text-slate-800 flex flex-col">
                <header className="border-b-1 border-slate-100 pb-3 mb-6 text-center opacity-40">
                    <h1 className="text-[10px] font-black uppercase tracking-[5px]">Foundation for Democratic Reforms</h1>
                </header>

                <div className="flex-1">
                    <h3 className="text-xs font-black text-[#1e3a8a] uppercase mb-4 tracking-widest border-b border-slate-100 pb-2">Student Score Details</h3>
                    <table className="w-full text-left text-[10px] border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white uppercase tracking-tighter">
                                <th className="p-3 font-bold">Student Name</th>
                                <th className="p-3 font-bold text-center">Roll No</th>
                                <th className="p-3 font-bold text-center">English %</th>
                                <th className="p-3 font-bold text-center">Maths %</th>
                                <th className="p-3 font-bold text-center">Science %</th>
                            </tr>
                        </thead>
                        <tbody>
                            {studentData.map((student, i) => (
                                <tr key={i} className="border-b border-slate-50 even:bg-slate-50/50 hover:bg-slate-100 transition-colors">
                                    <td className="p-3 font-bold text-slate-800">{student.name}</td>
                                    <td className="p-3 text-center text-slate-400 font-mono tracking-tighter">{student.rollNo}</td>
                                    <td className="p-3 text-center font-black text-indigo-700">{student.eng}%</td>
                                    <td className="p-3 text-center font-black text-emerald-700">{student.math}%</td>
                                    <td className="p-3 text-center font-black text-amber-700">{student.sci}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <footer className="pt-4 border-t border-slate-100 flex justify-center items-center opacity-30 uppercase tracking-[3px] text-[8px] font-black">
                    Page 02 • {school.name}
                </footer>
            </div>
        </div>
    );
}
