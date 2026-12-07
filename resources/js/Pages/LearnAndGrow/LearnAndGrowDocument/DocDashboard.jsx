import React, { useState, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { ChevronRight, FileText, Filter, Plus, Search } from "lucide-react";
import LearnAndGrowCard from "@/Components/reusable/LearnAndGrowCard";
import LearnAndGrowEditPopup from "@/Components/reusable/LearnAndGrowEditPopup";
import LearnAndGrowDeletePopup from "@/Components/reusable/LearnAndGrowDeletePopup";

// --- MOCK DATA (Gunakan ini sebagai fallback jika props documents belum berupa paginator) ---
const mockDocuments = {
    data: [
        {
            id: 1,
            type: "pdf",
            title: "Buku Saku Kesehatan & Keselamatan Kerja (K3)",
            description:
                "Panduan lengkap mengenai prosedur keselamatan kerja di lingkungan pabrik dan kantor. Wajib dibaca oleh seluruh karyawan baru.",
            category: "Kepatuhan",
            document_url: "#",
            created_at: "2026-06-01T00:00:00.000000Z",
        },
        {
            id: 2,
            type: "document",
            title: "Company Profile & Core Values 2026",
            description:
                "Dokumen presentasi pengenalan perusahaan, visi misi terbaru, dan nilai-nilai inti (core values) yang dijunjung tinggi.",
            category: "Onboarding",
            document_url: "#",
            created_at: "2026-06-03T00:00:00.000000Z",
        },
        {
            id: 3,
            type: "pdf",
            title: "Standard Operating Procedure (SOP) Pengadaan Barang",
            description:
                "Langkah-langkah dan alur persetujuan untuk melakukan pengajuan pembelian barang operasional (Purchase Request).",
            category: "SOP",
            document_url: "#",
            created_at: "2026-06-05T00:00:00.000000Z",
        },
    ],
    links: [],
};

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

const categories = [
    "Semua",
    "SOP",
    "Peraturan",
    "Sosialisasi",
];

export default function DocumentLibrary({ auth, documents = mockDocuments }) {
    const user = auth?.user ?? { name: "Karyawan" };

    // Extract items array and pagination links from Laravel's LengthAwarePaginator object
    const documentList = documents?.data ?? [];
    const paginationLinks = documents?.links ?? [];

        const [editing, setEditing] = useState(null);
        const [selectedDelete, setSelectedDelete] = useState(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Semua");

    // Client-side filtering on the current paginated page's dataset
    const filteredDocuments = useMemo(() => {
        return documentList.filter((doc) => {
            const matchesSearch =
                doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                doc.description
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase());
            const matchesCategory =
                selectedCategory === "Semua" ||
                doc.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [documentList, searchQuery, selectedCategory]);

    return (
        <AuthenticatedLayout>
            <Head title="Document Library - Learn & Grow" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 ">
                <div className="mx-auto max-w-7xl space-y-8 py-4">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-8 sm:px-10 sm:py-10">
                            {/* Decorative Background Elements */}
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <span>Learn & Grow</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Document Library
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-3">
                                        <FileText className="h-8 w-8 text-[#F0C653]" />
                                        Perpustakaan Dokumen
                                    </h1>
                                    <p className="mt-3 text-base leading-relaxed text-white/80">
                                        Akses dan unduh berbagai modul PDF, SOP,
                                        kebijakan, dan dokumen referensi untuk
                                        mendukung pekerjaan Anda.
                                    </p>
                                </div>

                                <div className="shrink-0">
                                    <Link
                                        href="/penginputan-dokumen"
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0C653] px-5 py-3 text-sm font-semibold text-[#80630C] shadow-lg shadow-[#F0C653]/20 transition hover:bg-[#e3b841]"
                                    >
                                        <Plus className="h-4 w-4 shrink-0" />
                                        Unggah Dokumen
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filter & Search Toolbar */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                        {/* Search Bar */}
                        <div className="relative w-full md:max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                                <Search className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul atau isi dokumen..."
                                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20"
                            />
                        </div>

                        {/* Category Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                            <div className="flex shrink-0 items-center gap-1.5 pl-1 pr-2 text-neutral-400">
                                <Filter className="h-4 w-4" />
                            </div>
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    onClick={() =>
                                        setSelectedCategory(category)
                                    }
                                    className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                                        selectedCategory === category
                                            ? "bg-[#484D91] text-white shadow-md shadow-[#484D91]/20"
                                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Document Grid */}
                    {filteredDocuments.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                            {filteredDocuments.map((doc) => (
                                <LearnAndGrowCard
                                    key={doc.id}
                                    resource={{
                                        id: doc.id,
                                        type: doc.type || "pdf",
                                        title: doc.title,
                                        description: doc.description,
                                        updatedAt: formatDate(doc.created_at),
                                        url: doc.document_url,
                                        category: doc.category,
                                    }}
                                    onEdit={(res) => setEditing(res)}
                                            onDelete={(res) => setSelectedDelete(res)}
                                            canManage={auth.user.hierarchy !== "Guest"} // optional: hide the buttons from some users
                                />
                            ))}
                        </div>
                    ) : (
                        /* Empty State */
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white py-24 text-center">
                            <div className="grid h-16 w-16 place-items-center rounded-full bg-neutral-100 text-neutral-400">
                                <FileText className="h-8 w-8" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                                Tidak ada dokumen ditemukan
                            </h3>
                            <p className="mt-2 text-sm text-neutral-500 max-w-sm">
                                Kami tidak dapat menemukan dokumen yang sesuai
                                dengan pencarian atau filter kategori Anda. Coba
                                kata kunci lain.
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

            <style jsx>{`
                /* Menyembunyikan scrollbar untuk category pills di tampilan mobile */
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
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
