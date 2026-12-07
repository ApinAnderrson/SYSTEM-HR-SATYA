import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import {
    AlertTriangle,
    CheckCircle2,
    FileSpreadsheet,
    Info,
    Loader2,
    Upload,
    X,
} from "lucide-react";
import { useRef, useState } from "react";

/*
 * Props dari ExcelController:
 * - result: null | { saved: number, skipped: [{ sheet, row, reason }] }
 */

const FORMAT_RULES = [
    "Satu sheet untuk satu karyawan.",
    "Di atas tabel: Nama : ... dan NIK : ... — karyawan harus sudah ada di tabel users (dicocokkan lewat NIK, nama, atau email).",
    "Judul kolom: Hari, Tanggal, Jam Kerja, Kegiatan, Jam Masuk, Jam Keluar, Terlambat, Cepat Pulang, Jam Efektif, Lembur, Catatan.",
    'Sheet tanpa kolom "Tanggal" (misalnya "Keterangan") otomatis dilewati.',
    "File yang sama boleh diupload ulang: data per karyawan per tanggal akan diperbarui, tidak dobel.",
];

const STATUS_RULES = [
    ["Hadir", "Masuk tepat waktu", "bg-emerald-50 text-emerald-700 ring-emerald-600/20"],
    ["Terlambat", "Ada menit terlambat", "bg-amber-50 text-amber-700 ring-amber-600/20"],
    ["Libur", "Tidak scan, jadwal 00:00-23:59", "bg-sky-50 text-sky-700 ring-sky-600/20"],
    ["Alpha", "Tidak scan di hari kerja", "bg-rose-50 text-rose-700 ring-rose-600/20"],
];

function formatSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ExcelUpload({ auth, result }) {
    const { data, setData, post, processing, errors, progress, reset, clearErrors } =
        useForm({ file: null });
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef(null);

    function pickFile(file) {
        if (!file) return;
        clearErrors("file");
        setData("file", file);
    }

    function removeFile() {
        reset("file");
        if (inputRef.current) inputRef.current.value = "";
    }

    function handleDrop(e) {
        e.preventDefault();
        setDragging(false);
        pickFile(e.dataTransfer.files?.[0]);
    }

    function submit(e) {
        e.preventDefault();
        post("/excel", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => removeFile(),
        });
    }

    const skipped = result?.skipped ?? [];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Import Absensi" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6">
                {/* HEADER */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                            <FileSpreadsheet className="h-4 w-4" />
                            Kehadiran
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                            Import Absensi
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500">
                            Upload laporan kehadiran dari mesin absensi (.xlsx, .xls, .csv).
                        </p>
                    </div>

                    <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-600 shadow-sm">
                        <Info className="h-4 w-4 text-[#484D91]" />
                        <span>
                            Maksimal <strong className="text-neutral-900">10 MB</strong> per file
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* UPLOAD + RESULT */}
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <form
                            onSubmit={submit}
                            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
                        >
                            <div className="border-b border-neutral-200 px-6 py-4">
                                <h2 className="font-semibold text-neutral-900">Upload File</h2>
                            </div>

                            <div className="p-6">
                                {/* DROP ZONE */}
                                <label
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragging(true);
                                    }}
                                    onDragLeave={() => setDragging(false)}
                                    onDrop={handleDrop}
                                    className={`flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
                                        dragging
                                            ? "border-[#484D91] bg-[#484D91]/5"
                                            : errors.file
                                              ? "border-rose-300 bg-rose-50/40"
                                              : "border-neutral-300 bg-neutral-50/70 hover:border-[#484D91]/50 hover:bg-[#484D91]/5"
                                    }`}
                                >
                                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#484D91]/10 text-[#484D91]">
                                        <Upload className="h-6 w-6" />
                                    </div>
                                    <p className="mt-4 text-sm font-semibold text-neutral-800">
                                        Klik untuk memilih file
                                        <span className="font-normal text-neutral-500">
                                            {" "}
                                            atau tarik & lepas di sini
                                        </span>
                                    </p>
                                    <p className="mt-1 text-xs text-neutral-400">
                                        Format: XLSX, XLS, CSV
                                    </p>
                                    <input
                                        ref={inputRef}
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        className="sr-only"
                                        onChange={(e) => pickFile(e.target.files?.[0])}
                                    />
                                </label>

                                {/* SELECTED FILE */}
                                {data.file && (
                                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-neutral-200 p-3">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                                            <FileSpreadsheet className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-neutral-900">
                                                {data.file.name}
                                            </p>
                                            <p className="text-xs text-neutral-500">
                                                {formatSize(data.file.size)}
                                            </p>
                                        </div>
                                        {!processing && (
                                            <button
                                                type="button"
                                                onClick={removeFile}
                                                title="Hapus file"
                                                aria-label="Hapus file"
                                                className="grid h-9 w-9 place-items-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-600"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* PROGRESS */}
                                {progress && (
                                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100">
                                        <div
                                            className="h-full rounded-full bg-[#484D91] transition-all"
                                            style={{ width: `${progress.percentage}%` }}
                                        />
                                    </div>
                                )}

                                {/* ERROR */}
                                {errors.file && (
                                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
                                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                        <span className="break-words">{errors.file}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end border-t border-neutral-200 px-6 py-4">
                                <button
                                    type="submit"
                                    disabled={!data.file || processing}
                                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Mengimpor...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="h-4 w-4" />
                                            Import
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* RESULT */}
                        {result && (
                            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                                <div className="border-b border-neutral-200 px-6 py-4">
                                    <h2 className="font-semibold text-neutral-900">Hasil Import</h2>
                                </div>

                                <div className="grid gap-3 p-6 sm:grid-cols-2">
                                    <div className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4">
                                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-2xl font-bold text-neutral-900">
                                                {result.saved}
                                            </p>
                                            <p className="text-xs text-neutral-500">
                                                Baris tersimpan
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4">
                                        <div
                                            className={`grid h-11 w-11 place-items-center rounded-xl ${
                                                skipped.length
                                                    ? "bg-amber-50 text-amber-700"
                                                    : "bg-neutral-100 text-neutral-400"
                                            }`}
                                        >
                                            <AlertTriangle className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-2xl font-bold text-neutral-900">
                                                {skipped.length}
                                            </p>
                                            <p className="text-xs text-neutral-500">Dilewati</p>
                                        </div>
                                    </div>
                                </div>

                                {skipped.length > 0 && (
                                    <div className="overflow-x-auto border-t border-neutral-200">
                                        <table className="min-w-full divide-y divide-neutral-200">
                                            <thead className="bg-neutral-50">
                                                <tr>
                                                    {["Sheet", "Baris", "Alasan"].map((head) => (
                                                        <th
                                                            key={head}
                                                            className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500"
                                                        >
                                                            {head}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100 bg-white">
                                                {skipped.map((s, i) => (
                                                    <tr
                                                        key={i}
                                                        className="transition hover:bg-neutral-50/80"
                                                    >
                                                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-neutral-800">
                                                            {s.sheet || "-"}
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-neutral-500">
                                                            {s.row ?? "-"}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-neutral-600">
                                                            {s.reason}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* FORMAT GUIDE */}
                    <aside className="h-fit overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <div className="border-b border-neutral-200 px-6 py-4">
                            <h2 className="font-semibold text-neutral-900">Format File</h2>
                        </div>

                        <ul className="space-y-3 p-6 text-sm text-neutral-600">
                            {FORMAT_RULES.map((rule, i) => (
                                <li key={i} className="flex gap-3">
                                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#484D91]/10 text-[11px] font-semibold text-[#282B64]">
                                        {i + 1}
                                    </span>
                                    <span>{rule}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="border-t border-neutral-200 p-6">
                            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                Status otomatis
                            </p>
                            <div className="space-y-2.5">
                                {STATUS_RULES.map(([label, desc, style]) => (
                                    <div key={label} className="flex items-center gap-3">
                                        <span
                                            className={`inline-flex w-24 justify-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
                                        >
                                            {label}
                                        </span>
                                        <span className="text-sm text-neutral-600">{desc}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
