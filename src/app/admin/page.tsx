"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

type School = {
    id: string;
    name: string;
    principalEmail: string;
    uploadDate: string;
    status: string;
    fileName?: string;
};

export default function AdminDashboard() {
    const [schools, setSchools] = useState<School[]>([]);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const { showToast } = useToast();

    useEffect(() => {
        fetchSchools();
    }, []);

    const fetchSchools = async () => {
        const res = await fetch("/api/schools");
        const data = await res.json();
        setSchools(data);
    };

    const updateStatus = async (id: string, status: 'Approved' | 'Rejected') => {
        setProcessingId(id);
        try {
            const res = await fetch(`/api/schools/status`, {
                method: 'POST',
                body: JSON.stringify({ id, status })
            });
            if (res.ok) {
                showToast(`Submission ${status} successfully`, 'success');
                if (status === 'Approved') {
                    console.log("Mock: Triggering n8n workflow...");
                }
            } else {
                showToast("Failed to update status", 'error');
            }
        } catch (err) {
            showToast("Connection error", 'error');
        } finally {
            setProcessingId(null);
            fetchSchools();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <Link href="/">
                        <Button variant="outline">Logout</Button>
                    </Link>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b bg-gray-50/50">
                        <h2 className="font-semibold">Submissions for Review</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-slate-500 bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="p-4 font-semibold uppercase tracking-wider text-[11px]">School Name</th>
                                    <th className="p-4 font-semibold uppercase tracking-wider text-[11px]">Principal Email</th>
                                    <th className="p-4 font-semibold uppercase tracking-wider text-[11px]">Upload Date</th>
                                    <th className="p-4 font-semibold uppercase tracking-wider text-[11px]">Status</th>
                                    <th className="p-4 font-semibold uppercase tracking-wider text-[11px] text-right">Review Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schools.map((school) => (
                                    <tr key={school.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4 font-bold text-slate-700">{school.name}</td>
                                        <td className="p-4 text-slate-500 max-w-[150px] truncate" title={school.principalEmail}>
                                            {school.principalEmail}
                                        </td>
                                        <td className="p-4 text-slate-400">
                                            {new Date(school.uploadDate).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${school.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                school.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                    'bg-amber-100 text-amber-700'
                                                }`}>
                                                {school.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right space-x-2">
                                            <div className="flex justify-end gap-2 items-center">
                                                {school.fileName ? (
                                                    <Link href={`/report/${school.id}`}>
                                                        <Button size="sm" variant="outline" className="h-8 border-slate-200 text-slate-600 hover:bg-slate-50">
                                                            <FileText className="mr-1.5 h-3.5 w-3.5" /> View Report
                                                        </Button>
                                                    </Link>
                                                ) : (
                                                    <span className="text-slate-300 text-[10px] font-bold uppercase">No File</span>
                                                )}

                                                {school.status === 'Pending' && (
                                                    <div className="flex gap-1.5 border-l border-slate-100 pl-2">
                                                        <Button
                                                            size="sm"
                                                            onClick={() => updateStatus(school.id, 'Approved')}
                                                            disabled={processingId === school.id}
                                                            className="bg-green-600 hover:bg-green-700 h-8 font-bold shadow-sm"
                                                        >
                                                            {processingId === school.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="mr-1.5 h-3.5 w-3.5" />}
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => updateStatus(school.id, 'Rejected')}
                                                            disabled={processingId === school.id}
                                                            className="h-8 font-bold shadow-sm"
                                                        >
                                                            {processingId === school.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="mr-1.5 h-3.5 w-3.5" />}
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
