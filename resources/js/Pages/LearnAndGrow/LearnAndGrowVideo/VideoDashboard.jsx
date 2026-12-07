import React, { useState, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { ChevronRight, PlayCircle, Plus, Search, Video } from "lucide-react";
import LearnAndGrowCard from "@/Components/reusable/LearnAndGrowCard";
import LearnAndGrowEditPopup from "@/Components/reusable/LearnAndGrowEditPopup";
import LearnAndGrowDeletePopup from "@/Components/reusable/LearnAndGrowDeletePopup";

const categories = [
    "Semua",
    "SOP",
    "Peraturan",
    "Sosialisasi",
];

export default function VideoLibrary({ auth, videos }) {
    const user = auth?.user ?? { name: "Karyawan" };

    console.log(videos);

        const [editing, setEditing] = useState(null);
        const [selectedDelete, setSelectedDelete] = useState(null);

    // Extract items array and pagination links from Laravel's LengthAwarePaginator object
    const videoList = videos?.data ?? [];
    const paginationLinks = videos?.links ?? [];

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Semua");

    // Client-side filtering on the current page's dataset
    const filteredVideos = useMemo(() => {
        return videoList.filter((video) => {
            const matchesSearch =
                video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (video.description &&
                    video.description
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()));
            const matchesCategory =
                selectedCategory === "Semua" ||
                video.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [videoList, searchQuery, selectedCategory]);

    return (
        <AuthenticatedLayout>
            <Head title="Video Library - Learn & Grow" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-8 py-4">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-8 sm:px-10 sm:py-10">
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <span>Learn & Grow</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Video Library
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-3">
                                        <PlayCircle className="h-8 w-8 text-[#F0C653]" />
                                        Video Pembelajaran
                                    </h1>
                                    <p className="mt-3 text-base leading-relaxed text-white/80">
                                        Jelajahi koleksi video tutorial, rekaman
                                        pelatihan, dan materi dokumentasi untuk
                                        meningkatkan kapasitas dan skill Anda.
                                    </p>
                                </div>

                                <div className="shrink-0">
                                    <Link
                                        href="/penginputan-video"
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0C653] px-5 py-3 text-sm font-semibold text-[#80630C] shadow-lg shadow-[#F0C653]/20 transition hover:bg-[#e3b841]"
                                    >
                                        <Plus className="h-4 w-4 shrink-0" />
                                        Unggah Video
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filter & Search Toolbar */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                        <div className="relative w-full md:max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                                <Search className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul atau deskripsi video..."
                                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20"
                            />
                        </div>
                    </div>

                    {/* Video Grid */}
                    {filteredVideos.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                            {filteredVideos.map((video) => (
                                <LearnAndGrowCard
                                    key={video.id}
                                    resource={{
                                        id: video.id,
                                        type: "video",
                                        title: video.title,
                                        description: video.description,
                                        updatedAt: video.created_at,
                                        url: video.video_url,
                                        category: video.category,
                                    }}
                                        onEdit={(res) => setEditing(res)}
                                        onDelete={(res) => setSelectedDelete(res)}
                                        canManage={auth.user.hierarchy !== "Guest"} // optional: hide the buttons from some users
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white py-24 text-center">
                            <div className="grid h-16 w-16 place-items-center rounded-full bg-neutral-100 text-neutral-400">
                                <Video className="h-8 w-8" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                                Tidak ada video ditemukan
                            </h3>
                            <p className="mt-2 text-sm text-neutral-500 max-w-sm">
                                Kami tidak dapat menemukan video yang sesuai
                                dengan pencarian atau filter kategori Anda.
                            </p>
                            <button
                                onClick={() => {
                                    setSearchQuery("");
                                    setSelectedCategory("Semua");
                                }}
                                className="mt-6 text-sm font-semibold text-[#484D91] hover:underline"
                            >
                                Reset Pencarian
                            </button>
                        </div>
                    )}

                    {/* Laravel Pagination Links Component */}
                    {paginationLinks.length > 3 && (
                        <div className="flex justify-center mt-6 gap-1 flex-wrap">
                            {paginationLinks.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || "#"}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                    className={`px-4 py-2 text-sm rounded-lg border transition ${
                                        link.active
                                            ? "bg-[#484D91] text-white border-[#484D91]"
                                            : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                                    } ${!link.url ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <LearnAndGrowEditPopup
                            open={!!editing}
                            resource={editing}
                            onClose={() => setEditing(null)}
                            categories={["SOP", "Peraturan", "Sosialisasi"]} // optional suggestions
                        />
            
                        <LearnAndGrowDeletePopup
                            open={!!selectedDelete}
                            resource={selectedDelete}
                            onClose={() => setSelectedDelete(null)}
                        />
        </AuthenticatedLayout>
    );
}
