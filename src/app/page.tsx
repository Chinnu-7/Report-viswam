import Link from "next/link";
import { User, ShieldCheck } from "lucide-react";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                    School Report Hub
                </h1>
                <p className="mt-4 text-lg text-gray-600">
                    Select your role to continue
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Link
                    href="/viswam"
                    className="group relative flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white p-10 shadow-sm transition-all hover:border-blue-500 hover:shadow-md"
                >
                    <div className="rounded-full bg-blue-100 p-4 transition-colors group-hover:bg-blue-200">
                        <User className="h-10 w-10 text-blue-600" />
                    </div>
                    <div className="text-center">
                        <h2 className="text-xl font-semibold text-gray-900">Viswam</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Submit data and manage schools
                        </p>
                    </div>
                </Link>
                <Link
                    href="/admin"
                    className="group relative flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white p-10 shadow-sm transition-all hover:border-purple-500 hover:shadow-md"
                >
                    <div className="rounded-full bg-purple-100 p-4 transition-colors group-hover:bg-purple-200">
                        <ShieldCheck className="h-10 w-10 text-purple-600" />
                    </div>
                    <div className="text-center">
                        <h2 className="text-xl font-semibold text-gray-900">Admin</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Review submissions and approve
                        </p>
                    </div>
                </Link>
            </div>
        </main>
    );
}
