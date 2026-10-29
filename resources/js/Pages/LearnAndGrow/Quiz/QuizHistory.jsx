import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { ChevronsRight, ClipboardList } from "lucide-react";

export default function QuizHistory(){


    return (
        <AuthenticatedLayout>
            <Head title="History Quiz" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 flex flex-col space-y-8">
                <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                    <div className="relative px-6 py-10 sm:px-10 sm:py-12">
                        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                        <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                            <div className="max-w-2xl">
                                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                    <span>Learn & Grow</span>
                                    <ChevronsRight className="h-3.5 w-3.5" />
                                    <span className="text-white">
                                        Daftar Kuis
                                    </span>
                                </div>
                                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-3">
                                    <ClipboardList className="h-8 w-8 text-[#F0C653]" />
                                    Perpustakaan Kuis & Evaluasi
                                </h1>
                                <p className="mt-4 text-base leading-relaxed text-white/80">
                                    Kelola dan lihat daftar seluruh kuis beserta
                                    jumlah pertanyaan di dalamnya.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </AuthenticatedLayout>
    );
}