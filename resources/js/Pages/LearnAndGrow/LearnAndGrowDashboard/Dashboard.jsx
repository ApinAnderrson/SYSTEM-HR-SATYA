import React from "react";
import LearnAndGrowCard from "@/Components/reusable/LearnAndGrowCard";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import {
    BookOpen,
    ChevronRight,
    FileText,
    Library,
    PlayCircle,
    Plus,
    Video,
} from "lucide-react";


// --- MOCK DATA (For Template Purposes) ---
const recentVideos = [
    {
        id: 1,
        title: "Panduan Penggunaan Sistem ERP Baru",
        category: "Teknologi",
        duration: "12:45",
        author: "Tim IT",
        date: "2 hari yang lalu",
        thumbnail:
            "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=400&h=250",
    },
    {
        id: 2,
        title: "Pelatihan Komunikasi Efektif di Tempat Kerja",
        category: "Soft Skill",
        duration: "45:00",
        author: "HRD",
        date: "5 hari yang lalu",
        thumbnail:
            "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400&h=250",
    },
    {
        id: 3,
        title: "Standard Operating Procedure (SOP) Gudang",
        category: "Operasional",
        duration: "08:20",
        author: "Operasional",
        date: "1 minggu yang lalu",
        thumbnail:
            "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400&h=250",
    },
];

const recentDocuments = [
    {
        id: 1,
        title: "Buku Saku Kesehatan & Keselamatan Kerja (K3)",
        type: "PDF",
        size: "2.4 MB",
        author: "HSE Dept",
        date: "Baru saja",
    },
    {
        id: 2,
        title: "Company Profile & Value 2026",
        type: "PPTX",
        size: "5.1 MB",
        author: "Corporate Comm",
        date: "3 hari yang lalu",
    },
    {
        id: 2,
        title: "Company Profile & Value 2026",
        type: "PPTX",
        size: "5.1 MB",
        author: "Corporate Comm",
        date: "3 hari yang lalu",
    },
    {
        id: 2,
        title: "Company Profile & Value 2026",
        type: "PPTX",
        size: "5.1 MB",
        author: "Corporate Comm",
        date: "3 hari yang lalu",
    },
    {
        id: 2,
        title: "Company Profile & Value 2026",
        type: "PPTX",
        size: "5.1 MB",
        author: "Corporate Comm",
        date: "3 hari yang lalu",
    },
    {
        id: 3,
        title: "Laporan Tren Industri Kuartal III",
        type: "PDF",
        size: "1.8 MB",
        author: "Research Team",
        date: "1 minggu yang lalu",
    },
];

function formatDate(value) {
    if (!value) return "—";

    const datePart = value.slice(0, 10);
    const date = new Date(`${datePart}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
}

export default function LearnAndGrowDashboard({ auth, document, video }) {
    const user = auth?.user ?? { name: "Karyawan" };

    const getCount = (source) => {
        if (!source) return 0;
        if (typeof source.total === "number") return source.total;
        if (Array.isArray(source)) return source.length;
        if (Array.isArray(source.data)) return source.data.length;
        return 0;
    }

    const stats = [
        {
            label: "Total Video",
            value: getCount(video),
            icon: Video,
            color: "text-blue-600",
            bg: "bg-blue-100",
        },
        {
            label: "Total Dokumen",
            value: getCount(document),
            icon: FileText,
            color: "text-emerald-600",
            bg: "bg-emerald-100",
        },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard - Learn & Grow" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-8 py-4">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
                            {/* Decorative Background Elements */}
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
                                <div className="">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <Library className="h-4 w-4" />
                                        <span>
                                            Portal Pembelajaran Internal
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                        Halo, <span className="capitalize">{user.name}</span>! Siap
                                        untuk belajar hal baru hari ini?
                                    </h1>
                                    <p className="mt-4 text-base leading-relaxed text-white/80">
                                        Tingkatkan keahlian dan pengetahuan Anda
                                        melalui modul video interaktif dan
                                        perpustakaan dokumen terpusat kami.
                                    </p>

                                    {/* Quick Actions */}
                                    <div className="mt-8 flex flex-wrap items-center gap-4">
                                        <Link
                                            href="/penginputan-video"
                                            className="flex items-center gap-2 rounded-xl bg-[#F0C653] px-5 py-2.5 text-sm font-semibold text-[#80630C] shadow-lg shadow-[#F0C653]/20 transition hover:bg-[#e3b841]"
                                        >
                                            <Video className="h-4 w-4" />
                                            Unggah Video
                                        </Link>
                                        <Link
                                            href="/penginputan-dokumen"
                                            className="flex items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur border border-white/20 transition hover:bg-white/20"
                                        >
                                            <FileText className="h-4 w-4" />
                                            Unggah Dokumen
                                        </Link>
                                    </div>
                                </div>

                                {/* Minimal Search / Info Box */}
                                {/* <div className="hidden shrink-0 md:block w-72">
                                    <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                                        <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4 text-[#F0C653]" />
                                            Target Mingguan
                                        </h3>
                                        <div className="w-full bg-black/20 rounded-full h-2.5 mb-2">
                                            <div
                                                className="bg-[#F0C653] h-2.5 rounded-full"
                                                style={{ width: "65%" }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-white/70">
                                            65% selesai (3.2 / 5 jam)
                                        </p>
                                    </div>
                                </div> */}
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:gap-6">
                        {stats.map((stat, idx) => (
                            <div
                                key={idx}
                                className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                            >
                                <div
                                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${stat.bg} ${stat.color}`}
                                >
                                    <stat.icon className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-neutral-900">
                                        {stat.value}
                                    </p>
                                    <p className="text-sm font-medium text-neutral-500">
                                        {stat.label}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-8 lg:grid-cols-3">
                        {/* LEFT COLUMN: Video Grid (Takes up 2 cols on large screens) */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                    <PlayCircle className="h-5 w-5 text-[#484D91]" />
                                    Video Terbaru
                                </h2>
                                <Link
                                    href="/sop-prosedur/video"
                                    className="text-sm font-semibold text-[#484D91] hover:underline flex items-center"
                                >
                                    Lihat Semua{" "}
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                {video.map((video) => (
                                    <LearnAndGrowCard
                                        resource={{
                                            type: "video",
                                            title: video.title,
                                            description:
                                                video.description,
                                            updatedAt:
                                                video.created_at,
                                            url: video.video_url,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Document List */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-[#484D91]" />
                                    Dokumen Terbaru
                                </h2>
                                <Link
                                    href="/sop-prosedur/dokumen"
                                    className="text-sm font-semibold text-[#484D91] hover:underline flex items-center"
                                >
                                    Lihat Semua{" "}
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </div>

                            <div className="flex flex-col gap-3">
                                {document.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="group flex items-start gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md hover:border-[#484D91]/30 cursor-pointer"
                                    >
                                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-red-50 text-red-500 transition group-hover:bg-red-100">
                                            <FileText className="h-6 w-6" />
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <h3 className="truncate font-semibold text-neutral-900 group-hover:text-[#484D91] transition">
                                                {doc.title}
                                            </h3>
                                            <p className="text-xs">{doc.description}</p>
                                            {/* <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                                                <span className="font-medium">
                                                    {doc.type}
                                                </span>
                                                <span>•</span>
                                                <span>{doc.size}</span>
                                            </div> */}
                                            <p className="mt-1 text-xs text-neutral-400">
                                                Diunggah: {formatDate(doc.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                                {/* Upload Shortcut Card */}
                                <Link
                                    href="/penginputan-dokumen"
                                    className="mt-2 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-6 text-neutral-500 transition hover:border-[#484D91]/50 hover:bg-[#484D91]/5 hover:text-[#484D91]"
                                >
                                    <Plus className="h-5 w-5" />
                                    <span className="font-medium text-sm">
                                        Unggah Dokumen Baru
                                    </span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
