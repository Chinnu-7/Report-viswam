"use client";

import React, { useEffect, useState, ChangeEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Upload, FileText, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

type School = {
    id: string;
    name: string;
    principalEmail: string;
    uploadDate: string;
    status: string;
    fileName?: string;
};

export default function ViswamDashboard() {
    const [schools, setSchools] = useState<School[]>([]);
    const [loading, setLoading] = useState(true);
    const [newSchoolName, setNewSchoolName] = useState("");
    const [newPrincipalEmail, setNewPrincipalEmail] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [selectedSchools, setSelectedSchools] = useState<Set<string>>(new Set());
    const [uploadingId, setUploadingId] = useState<string | null>(null);
    const { showToast } = useToast();

    useEffect(() => {
        fetchSchools();
    }, []);

    const fetchSchools = async () => {
        const res = await fetch("/api/schools");
        const data = await res.json();
        setSchools(data);
        setLoading(false);
    };

    const addSchool = async () => {
        if (!newSchoolName || !newPrincipalEmail) return;
        setIsAdding(true);
        try {
            const res = await fetch("/api/schools", {
                method: "POST",
                body: JSON.stringify({ name: newSchoolName, principalEmail: newPrincipalEmail }),
            });
            if (res.ok) {
                showToast("School added successfully", 'success');
                setNewSchoolName("");
                setNewPrincipalEmail("");
                fetchSchools();
            } else {
                showToast("Failed to add school", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        } finally {
            setIsAdding(false);
        }
    };

    const deleteSchools = async () => {
        const ids = Array.from(selectedSchools).join(",");
        try {
            const res = await fetch(`/api/schools/delete?ids=${ids}`, { method: "DELETE" });
            if (res.ok) {
                showToast("Deleted selected schools", 'success');
                setSelectedSchools(new Set());
                fetchSchools();
            } else {
                showToast("Delete failed", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    };

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>, schoolId: string) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploadingId(schoolId);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("schoolId", schoolId);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                showToast("File uploaded and queue for review", 'success');
                fetchSchools();
            } else {
                showToast("Upload failed", 'error');
            }
        } catch (err) {
            showToast("Upload interrupted", 'error');
        } finally {
            setUploadingId(null);
        }
    };

    const toggleSelect = (id: string) => {
        const newSelected = new Set(selectedSchools);
        if (newSelected.has(id)) newSelected.delete(id);
        else newSelected.add(id);
        setSelectedSchools(newSelected);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Viswam Dashboard</h1>
                    <Link href="/">
                        <Button variant="outline">Logout</Button>
                    </Link>
                </div>

                {/* Add School Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
                    <h2 className="text-lg font-semibold mb-4">Add New School</h2>
                    <div className="flex gap-4 items-end">
                        <div className="grid gap-2 flex-1">
                            <label className="text-sm font-medium">School Name</label>
                            <Input
                                value={newSchoolName}
                                onChange={(e) => setNewSchoolName(e.target.value)}
                                placeholder="Enter school name"
                            />
                        </div>
                        <div className="grid gap-2 flex-1">
                            <label className="text-sm font-medium">Principal Email</label>
                            <Input
                                value={newPrincipalEmail}
                                onChange={(e) => setNewPrincipalEmail(e.target.value)}
                                placeholder="principal@school.com"
                            />
                        </div>
                        <Button onClick={addSchool} disabled={isAdding}>
                            {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                            Add School
                        </Button>
                    </div>
                </div>

                {/* School List */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50/50">
                        <h2 className="font-semibold">Registered Schools</h2>
                        {selectedSchools.size > 0 && (
                            <Button variant="destructive" size="sm" onClick={deleteSchools}>
                                <Trash2 className="mr-2 h-4 w-4" /> Delete Selected ({selectedSchools.size})
                            </Button>
                        )}
                    </div>

                    <table className="w-full text-sm text-left">
                        <thead className="text-gray-500 bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 w-10">
                                    {/* Select All Checkbox could go here */}
                                </th>
                                <th className="p-4 font-medium">School Name</th>
                                <th className="p-4 font-medium">Principal Email</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Report</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {schools.map((school) => (
                                <tr key={school.id} className="border-b hover:bg-gray-50/50">
                                    <td className="p-4">
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300"
                                            checked={selectedSchools.has(school.id)}
                                            onChange={() => toggleSelect(school.id)}
                                        />
                                    </td>
                                    <td className="p-4 font-medium">{school.name}</td>
                                    <td className="p-4 text-gray-500">{school.principalEmail}</td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${school.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                            school.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {school.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {school.fileName ? (
                                            <Link href={`/report/${school.id}`}>
                                                <Button size="sm" variant="outline" className="h-8">
                                                    <FileText className="mr-2 h-3.5 w-3.5" /> View Report
                                                </Button>
                                            </Link>
                                        ) : (
                                            <span className="text-gray-400 text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="relative">
                                            <input
                                                type="file"
                                                accept=".xlsx, .xls"
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                onChange={(e) => handleFileUpload(e, school.id)}
                                                title="Upload Assessment File"
                                            />
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className={`h-8 w-8 p-0 pointer-events-none ${uploadingId === school.id ? 'animate-pulse' : ''}`}
                                            >
                                                {uploadingId === school.id ? <Loader2 className="h-4 w-4 animate-spin text-blue-500" /> : <Upload className="h-4 w-4 text-gray-500" />}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {schools.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">
                                        No schools added yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
