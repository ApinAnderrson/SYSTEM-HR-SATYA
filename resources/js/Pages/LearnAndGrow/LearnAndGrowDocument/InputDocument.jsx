import React, { useRef, useState } from "react";
import {
    ArrowRight,
    BookOpen,
    ChevronRight,
    FileText,
    Info,
    LinkIcon,
    Paperclip,
    Send,
    Tags,
    UploadCloud,
    X
} from "lucide-react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import { toast } from "sonner";
import { DropdownString } from "@/Components/reusable/Dropdown";

// --- REUSABLE COMPONENTS ---
const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

function Field({ label, required, hint, error, children }) {
    return (
        <div className="flex flex-col">
            <label className="text-sm font-medium text-neutral-800">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
            {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
            {hint && !error && <p className="mt-1.5 text-xs text-neutral-500">{hint}</p>}
        </div>
    );
}

function SectionTitle({ icon: Icon, title, description }) {
    return (
        <div className="mb-5 flex items-start gap-3 border-b border-neutral-100 pb-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <h2 className="font-semibold text-neutral-900">{title}</h2>
                <p className="mt-0.5 text-sm text-neutral-500">{description}</p>
            </div>
        </div>
    );
}

// --- MAIN TEMPLATE ---
export default function DocumentFormTemplate() {
    const fileInputRef = useRef(null);

    const [isDragging, setIsDragging] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: "",
        description: "",
        document_url: "",
        category: "",
    });

    function submit(event) {
        event.preventDefault();

        // Note: Inertia automatically handles multipart/form-data when a File object is present in 'data'
        post("/penginputan-dokumen", {
            preserveScroll: true,
            onSuccess: () => {
                // reset();
                toast.success("Berhasil mengunggah dokumen.");
            },
            onError: (errs) =>
                toast.error(
                    errs.from ??
                    Object.values(errs)[0] ??
                    "Gagal mengunggah dokumen."
                ),
        });
    }

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            // Get the first dropped file and save it to the Inertia state
            setData("document_file", e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    const handleRemoveFile = () => {
        setData("document_file", null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <AuthenticatedLayout>
            <Head title="Penginputan Dokumen" />
            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 ">
                <div className="mx-auto max-w-7xl space-y-6 py-8">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                        <div className="relative px-6 py-7 sm:px-8">
                            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl" />
                            <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl" />

                            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-white/65">
                                        <span>Learn & Grow</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span>Document Library</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Tambah Dokumen
                                        </span>
                                    </div>
                                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                        Unggah Dokumen Pembelajaran
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                                        Bagikan modul PDF, presentasi, atau
                                        panduan kerja untuk memfasilitasi proses
                                        belajar karyawan.
                                    </p>
                                </div>

                                <div className="flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                                    <BookOpen className="h-5 w-5 text-[#F0C653]" />
                                    <div>
                                        <p className="text-xs text-white/60">
                                            Kontributor
                                        </p>
                                        <p className="font-semibold capitalize">
                                            Karyawan
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form
                        onSubmit={submit}
                        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                    >
                        {/* Main Form Fields */}
                        <div className="space-y-6">
                            {/* Section 1: Informasi Dokumen */}
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={FileText}
                                    title="Informasi Dokumen"
                                    description="Lengkapi judul dan deskripsi dari dokumen yang akan diunggah."
                                />

                                <div className="grid gap-5">
                                    <Field
                                        label="Judul Dokumen"
                                        required
                                        error={errors.title}
                                    >
                                        <input
                                            type="text"
                                            value={data.title}
                                            onChange={(e) =>
                                                setData("title", e.target.value)
                                            }
                                            placeholder="Contoh: Modul Panduan Keselamatan Kerja (K3)"
                                            className={inputClass}
                                        />
                                    </Field>

                                    <Field
                                        label="Deskripsi Materi"
                                        required
                                        error={errors.description}
                                    >
                                        <textarea
                                            rows={4}
                                            value={data.description}
                                            onChange={(e) =>
                                                setData(
                                                    "description",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Jelaskan secara singkat isi dan tujuan dari dokumen ini..."
                                            className={`${inputClass} resize-none`}
                                        />
                                    </Field>

                                    <DropdownString
                                                                            label={"Kategori"}
                                                                            list={['SOP', 'Peraturan', 'Sosialisasi']}
                                                                            data={data.category}
                                                                            setData={(value) =>
                                                                                setData("category", value)
                                                                            }
                                                                            errors={errors.category}
                                                                            placeholder="Pilih Kategori"
                                                                        />
                                </div>
                            </section>

                            {/* Section 2: Unggah File */}
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={UploadCloud}
                                    title="Unggah File"
                                    description="Pilih file dokumen dari perangkat Anda."
                                />

                                <Field
                                    label="URL Video (YouTube / G-Drive)"
                                    required
                                    error={errors.document_url}
                                >
                                    <div className="relative">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                                            <LinkIcon className="h-4 w-4" />
                                        </div>
                                        <input
                                            type="url"
                                            value={data.document_url}
                                            onChange={(e) =>
                                                setData(
                                                    "document_url",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://www.youtube.com/watch?v=..."
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                </Field>
                                {/* Checkbox (unchanged) */}
                                {/* <div className="mt-2 border-t border-neutral-100 pt-5">
                                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 transition hover:border-[#484D91]/30">
                                        <input
                                            type="checkbox"
                                            checked={data.is_published}
                                            onChange={(e) =>
                                                setData(
                                                    "is_published",
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#484D91] focus:ring-[#484D91]"
                                        />
                                        <span>
                                            <span className="block text-sm font-medium text-neutral-800">
                                                Langsung Publikasikan
                                            </span>
                                            <span className="mt-0.5 block text-xs leading-5 text-neutral-500">
                                                Jika dicentang, dokumen akan
                                                langsung tersedia dan dapat
                                                diunduh oleh karyawan lain.
                                            </span>
                                        </span>
                                    </label>
                                </div> */}
                            </section>
                        </div>

                        {/* Sidebar / Summary */}
                        <aside className="space-y-4 lg:sticky lg:top-24">
                            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-[#484D91]" />
                                    <h2 className="font-semibold text-neutral-900">
                                        Ringkasan Dokumen
                                    </h2>
                                </div>

                                <div className="space-y-4 text-sm">
                                    <div>
                                        <p className="text-xs text-neutral-400">
                                            Judul
                                        </p>
                                        <p className="mt-1 font-medium text-neutral-800 line-clamp-2">
                                            {data.title || "Belum ada judul"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-neutral-400">
                                            File Terlampir
                                        </p>
                                        <p className="mt-1 font-medium text-neutral-800 line-clamp-1">
                                            {data.document_file
                                                ? data.document_file.name
                                                : "Belum ada file"}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
                                        <span className="text-neutral-500">
                                            Status
                                        </span>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                data.is_published
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-[#F0C653]/20 text-[#80630C]"
                                            }`}
                                        >
                                            {data.is_published
                                                ? "Publik"
                                                : "Draft"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800">
                                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                                <div className="text-xs leading-5 space-y-1">
                                    <p className="font-semibold">
                                        Ketentuan Upload:
                                    </p>
                                    <ul className="list-disc pl-4 opacity-90">
                                        <li>Maksimal ukuran file 10MB.</li>
                                        <li>
                                            Format: PDF, Word, Excel,
                                            PowerPoint.
                                        </li>
                                        <li>Pastikan dokumen bebas virus.</li>
                                    </ul>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#484D91] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#484D91]/20 transition hover:bg-[#3B407E] disabled:opacity-75 disabled:cursor-not-allowed"
                            >
                                <Send className="h-4 w-4" />
                                {processing
                                    ? "Mengunggah..."
                                    : "Simpan Dokumen"}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    reset();
                                    if (fileInputRef.current)
                                        fileInputRef.current.value = "";
                                }}
                                className="flex w-full items-center justify-center rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
                            >
                                Batal / Reset
                            </button>
                        </aside>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}