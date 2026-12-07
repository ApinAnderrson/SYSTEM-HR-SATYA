import React, { useState } from "react";
import LearnAndGrowCard from "@/Components/reusable/LearnAndGrowCard";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import {
    ChevronRight,
    FileText,
    Library,
    PlayCircle,
    Plus,
    Video,
} from "lucide-react";
import LearnAndGrowEditPopup from "@/Components/reusable/LearnAndGrowEditPopup";
import LearnAndGrowDeletePopup from "@/Components/reusable/LearnAndGrowDeletePopup";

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



/* Small presentational pieces (layout only) */
function SectionHeader({ icon: Icon, title, subtitle, href }) {
    return (
        <div className="flex items-end justify-between gap-4 border-b border-neutral-200 pb-4">
            <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-neutral-900 sm:text-xl">
                        {title}
                    </h2>
                    <p className="text-sm text-neutral-500">{subtitle}</p>
                </div>
            </div>
            <Link
                href={href}
                className="flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#484D91] transition hover:bg-[#484D91]/5"
            >
                Lihat Semua
                <ChevronRight className="h-4 w-4" />
            </Link>
        </div>
    );
}

function UploadTile({ href, icon: Icon, label }) {
    return (
        <Link
            href={href}
            className="flex min-h-[16rem] h-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-6 text-neutral-500 transition hover:border-[#484D91]/50 hover:bg-[#484D91]/5 hover:text-[#484D91]"
        >
            <div className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200">
                <Plus className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="h-4 w-4" />
                {label}
            </span>
        </Link>
    );
}

export default function LearnAndGrowDashboard({ auth, document, video }) {
    const user = auth?.user ?? { name: "Karyawan" };

    const [editing, setEditing] = useState(null);
    const [selectedDelete, setSelectedDelete] = useState(null);

    const getCount = (source) => {
        if (!source) return 0;
        if (typeof source.total === "number") return source.total;
        if (Array.isArray(source)) return source.length;
        if (Array.isArray(source.data)) return source.data.length;
        return 0;
    };

    const ALLOWED_DIVISIONS = ["Kepatuhan", "Admin"];

    const avialAddLnGUser = ALLOWED_DIVISIONS.includes(user?.division)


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
                <div className="mx-auto max-w-7xl space-y-12 py-4">
                    {/* ===== HERO ===== */}
                    <section className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
                            {/* Decorative Background Elements */}
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
                                {/* Greeting + actions */}
                                <div className="max-w-2xl">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <Library className="h-4 w-4" />
                                        <span>Portal Pembelajaran Internal</span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                        Halo,{" "}
                                        <span className="capitalize">
                                            {user.name}
                                        </span>
                                        ! Siap untuk belajar hal baru hari ini?
                                    </h1>
                                    <p className="mt-4 text-base leading-relaxed text-white/80">
                                        Tingkatkan keahlian dan pengetahuan Anda
                                        melalui modul video interaktif dan
                                        perpustakaan dokumen terpusat kami.
                                    </p>

                                    {/* Quick Actions */}
                                    <div className="mt-8 flex flex-wrap items-center gap-3">
                                        <Link
                                            href="/penginputan-video"
                                            className="flex items-center gap-2 rounded-xl bg-[#F0C653] px-5 py-2.5 text-sm font-semibold text-[#80630C] shadow-lg shadow-[#F0C653]/20 transition hover:bg-[#e3b841]"
                                        >
                                            <Video className="h-4 w-4" />
                                            Unggah Video
                                        </Link>
                                        <Link
                                            href="/penginputan-dokumen"
                                            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                                        >
                                            <FileText className="h-4 w-4" />
                                            Unggah Dokumen
                                        </Link>
                                    </div>
                                </div>

                                {/* Stats (inside the hero) */}
                                <div className="grid grid-cols-2 gap-4 lg:w-80 lg:grid-cols-1">
                                    {stats.map((stat, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur"
                                        >
                                            <div
                                                className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${stat.bg} ${stat.color}`}
                                            >
                                                <stat.icon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-white">
                                                    {stat.value}
                                                </p>
                                                <p className="text-sm font-medium text-white/70">
                                                    {stat.label}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ===== VIDEOS ===== */}
                    <section className="space-y-6">
                        <SectionHeader
                            icon={PlayCircle}
                            title="Video Terbaru"
                            subtitle="Materi video pembelajaran yang baru ditambahkan"
                            href="/sop-prosedur/video"
                        />

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {video?.map((v) => (
                                    <LearnAndGrowCard
                                        key={`v-${v.id}`}
                                        resource={{
                                            id: v.id,
                                            type: "video",
                                            title: v.title,
                                            description: v.description,
                                            updatedAt: v.created_at,
                                            url: v.video_url,
                                            category: v.category,
                                        }}
                                        onEdit={(res) => setEditing(res)}
                                        onDelete={(res) => setSelectedDelete(res)}
                                        canManage={auth.user.hierarchy !== "Guest"}
                                    />
                                ))}

                                {avialAddLnGUser && (
                                    <>
                                        {/* Upload Shortcut Tile */}
                                        <UploadTile
                                            href="/penginputan-dokumen"
                                            icon={FileText}
                                            label="Unggah Dokumen Baru"
                                        />
                                    </>
                                )}
                            </div>
                    </section>

                    {/* ===== DOCUMENTS ===== */}
                    <section className="space-y-6">
                        <SectionHeader
                            icon={FileText}
                            title="Dokumen Terbaru"
                            subtitle="SOP, peraturan, dan materi sosialisasi terbaru"
                            href="/sop-prosedur/dokumen"
                        />

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {document?.map((doc) => (
                                <LearnAndGrowCard
                                    key={`d-${doc.id}`}
                                    resource={{
                                        id: doc.id,
                                        type: "document",
                                        title: doc.title,
                                        description: doc.description,
                                        updatedAt: doc.created_at,
                                        url: doc.document_url,
                                        category: doc.category,
                                    }}
                                    onEdit={(res) => setEditing(res)}
                                    onDelete={(res) => setSelectedDelete(res)}
                                    canManage={auth.user.hierarchy !== "Guest"}
                                />
                            ))}

                            {avialAddLnGUser && (
                                <>
                                    {/* Upload Shortcut Tile */}
                                    <UploadTile
                                        href="/penginputan-dokumen"
                                        icon={FileText}
                                        label="Unggah Dokumen Baru"
                                    />
                                </>
                            )}

                        </div>
                    </section>
                </div>
            </div>

            <LearnAndGrowEditPopup
                open={!!editing}
                resource={editing}
                onClose={() => setEditing(null)}
                categories={["SOP", "Peraturan", "Sosialisasi"]}
            />

            <LearnAndGrowDeletePopup
                open={!!selectedDelete}
                resource={selectedDelete}
                onClose={() => setSelectedDelete(null)}
            />
        </AuthenticatedLayout>
    );
}
