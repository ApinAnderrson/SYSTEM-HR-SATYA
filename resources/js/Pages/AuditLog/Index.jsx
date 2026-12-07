import AvatarDisplay from "@/Components/reusable/Avatar";
import { DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import {
    CalendarDays,
    Download,
    Eye,
    FileClock,
    Globe,
    LogIn,
    LogOut,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    X,
} from "lucide-react";
import { useState } from "react";

/*
 * Props dari AuditLogController@index (tabel audit_logs):
 * - logs:    paginator (data, links, from, to, total). Tiap item:
 *            { id, event, auditable_type, auditable_id,
 *              user: { id, name, nik } | null,
 *              old_values, new_values, ip_address, created_at }
 * - modules: array nama modul (nama class pendek dari auditable_type)
 * - filters: { search, event, module, date_from, date_to }
 */

const eventMeta = {
    created: {
        label: "Tambah",
        verb: "Menambahkan",
        icon: Plus,
        style: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    },
    updated: {
        label: "Ubah",
        verb: "Mengubah",
        icon: Pencil,
        style: "bg-sky-50 text-sky-700 ring-sky-600/20",
    },
    deleted: {
        label: "Hapus",
        verb: "Menghapus",
        icon: Trash2,
        style: "bg-rose-50 text-rose-700 ring-rose-600/20",
    },
    login: {
        label: "Login",
        verb: "Login ke sistem",
        icon: LogIn,
        style: "bg-[#484D91]/10 text-[#282B64] ring-[#484D91]/20",
    },
    logout: {
        label: "Logout",
        verb: "Logout dari sistem",
        icon: LogOut,
        style: "bg-neutral-100 text-neutral-600 ring-neutral-500/20",
    },
    export: {
        label: "Export",
        verb: "Mengekspor data",
        icon: Download,
        style: "bg-violet-50 text-violet-700 ring-violet-600/20",
    },
};

const fallbackEvent = {
    label: "Lainnya",
    verb: "",
    icon: FileClock,
    style: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

const eventFilterMap = {
    "Semua aksi": "",
    Tambah: "created",
    Ubah: "updated",
    Hapus: "deleted",
    Login: "login",
    Logout: "logout",
    Export: "export",
};

// Field sensitif tidak pernah ditampilkan nilainya
const HIDDEN_FIELDS = ["password", "pin", "remember_token", "token"];

function getEventMeta(event) {
    return eventMeta[event] ?? { ...fallbackEvent, label: event || "Lainnya" };
}

function formatDateTime(value) {
    if (!value) return { date: "-", time: "" };
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return { date: String(value), time: "" };

    return {
        date: d.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        time: d.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        }),
    };
}

// "App\Models\Employee" -> "Employee"
function shortSubject(auditableType) {
    if (!auditableType) return "";
    return String(auditableType).split("\\").pop();
}

function subjectLabel(log) {
    const name = shortSubject(log.auditable_type);
    if (!name) return "-";
    return log.auditable_id ? `${name} #${log.auditable_id}` : name;
}

// Tabel tidak punya kolom description, jadi dibuat dari event + objek
function buildDescription(log) {
    const meta = getEventMeta(log.event);
    const subject = shortSubject(log.auditable_type);

    if (["created", "updated", "deleted"].includes(log.event)) {
        const changedCount = buildChanges(log).filter((c) => c.changed).length;
        const base = `${meta.verb} data ${subjectLabel(log)}`;
        return log.event === "updated" && changedCount
            ? `${base} (${changedCount} field)`
            : base;
    }

    if (meta.verb) {
        return subject ? `${meta.verb} ${subject}` : meta.verb;
    }

    return subject ? `${log.event} ${subjectLabel(log)}` : log.event || "-";
}

function formatValue(field, value) {
    if (HIDDEN_FIELDS.includes(field)) return "••••••";
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
}

function parseJson(value) {
    if (!value) return {};
    if (typeof value === "string") {
        try {
            return JSON.parse(value) ?? {};
        } catch {
            return {};
        }
    }
    return value;
}

function buildChanges(log) {
    const oldValues = parseJson(log?.old_values);
    const newValues = parseJson(log?.new_values);
    const keys = Array.from(
        new Set([...Object.keys(oldValues), ...Object.keys(newValues)]),
    ).filter((key) => !["updated_at", "created_at"].includes(key));

    return keys.map((key) => ({
        field: key,
        old: oldValues[key],
        new: newValues[key],
        changed:
            JSON.stringify(oldValues[key]) !== JSON.stringify(newValues[key]),
    }));
}

export default function AuditLogIndex({
    auth,
    logs,
    modules = [],
    filters = {},
}) {
    const rows = logs?.data ?? logs ?? [];

    console.log(logs)

    const [search, setSearch] = useState(filters.search ?? "");
    const [event, setEvent] = useState(filters.event ?? "");
    const [module, setModule] = useState(filters.module ?? "");
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? "");
    const [dateTo, setDateTo] = useState(filters.date_to ?? "");
    const [selectedLog, setSelectedLog] = useState(null);

    const hasActiveFilter =
        filters.search ||
        filters.event ||
        filters.module ||
        filters.date_from ||
        filters.date_to;

    function handleFilter(e) {
        e.preventDefault();

        router.get(
            route("auditlog.index"),
            {
                search: search || undefined,
                event: event || undefined,
                module: module || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function resetFilter() {
        setSearch("");
        setEvent("");
        setModule("");
        setDateFrom("");
        setDateTo("");
        router.get(route("auditlog.index"), {}, { replace: true });
    }

    function openPicker(e) {
        try {
            e.currentTarget.showPicker?.();
        } catch (error) {
            console.warn("Date picker gagal dibuka:", error);
        }
    }

    const selectedEventLabel =
        Object.keys(eventFilterMap).find(
            (key) => eventFilterMap[key] === event,
        ) || "";

    const moduleOptions = ["Semua modul", ...modules];

    const changes = selectedLog ? buildChanges(selectedLog) : [];
    const selectedMeta = selectedLog ? getEventMeta(selectedLog.event) : null;
    const selectedTime = selectedLog
        ? formatDateTime(selectedLog.created_at)
        : null;

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Audit Log" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6">
                {/* HEADER */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                            <ShieldCheck className="h-4 w-4" />
                            Keamanan & Monitoring
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                            Audit Log
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500">
                            Riwayat seluruh aktivitas pengguna di dalam sistem.
                        </p>
                    </div>

                    <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-600 shadow-sm">
                        <FileClock className="h-4 w-4 text-[#484D91]" />
                        <span>
                            Total{" "}
                            <strong className="text-neutral-900">
                                {logs?.total ?? rows.length}
                            </strong>{" "}
                            aktivitas
                        </span>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                    {/* FILTER */}
                    <form
                        onSubmit={handleFilter}
                        className="flex flex-col gap-3 border-b border-neutral-200 p-4"
                    >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari pengguna, NIK, modul, ID, atau IP..."
                                    className="h-11 w-full rounded-xl border-neutral-300 pl-10 pr-4 text-sm placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-[#484D91]"
                                />
                            </div>

                            <div className="lg:w-44">
                                <DropdownString
                                    list={Object.keys(eventFilterMap)}
                                    data={selectedEventLabel}
                                    setData={(selected) =>
                                        setEvent(eventFilterMap[selected] ?? "")
                                    }
                                    placeholder="Semua aksi"
                                />
                            </div>

                            <div className="lg:w-48">
                                <DropdownString
                                    list={moduleOptions}
                                    data={module}
                                    setData={(selected) =>
                                        setModule(
                                            selected === "Semua modul"
                                                ? ""
                                                : selected,
                                        )
                                    }
                                    placeholder="Semua modul"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="flex flex-1 items-center gap-2">
                                <div className="relative flex-1">
                                    <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="date"
                                        value={dateFrom}
                                        max={dateTo || undefined}
                                        onChange={(e) =>
                                            setDateFrom(e.target.value)
                                        }
                                        onFocus={openPicker}
                                        aria-label="Dari tanggal"
                                        className="h-11 w-full rounded-xl border-neutral-300 pl-10 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                    />
                                </div>
                                <span className="text-sm text-neutral-400">
                                    s/d
                                </span>
                                <div className="relative flex-1">
                                    <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="date"
                                        value={dateTo}
                                        min={dateFrom || undefined}
                                        onChange={(e) =>
                                            setDateTo(e.target.value)
                                        }
                                        onFocus={openPicker}
                                        aria-label="Sampai tanggal"
                                        className="h-11 w-full rounded-xl border-neutral-300 pl-10 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="h-11 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:bg-neutral-700"
                                >
                                    Terapkan
                                </button>

                                {hasActiveFilter && (
                                    <button
                                        type="button"
                                        onClick={resetFilter}
                                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
                                    >
                                        <X className="h-4 w-4" />
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>

                    {/* TABLE */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-neutral-200">
                            <thead className="bg-neutral-50">
                                <tr>
                                    {[
                                        "Waktu",
                                        "Pengguna",
                                        "Aksi",
                                        "Modul",
                                        "Deskripsi",
                                        "IP Address",
                                    ].map((head) => (
                                        <th
                                            key={head}
                                            className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500"
                                        >
                                            {head}
                                        </th>
                                    ))}
                                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                        Detail
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-neutral-100 bg-white">
                                {rows.map((log) => {
                                    const meta = getEventMeta(log.event);
                                    const EventIcon = meta.icon;
                                    const time = formatDateTime(log.created_at);
                                    const description = buildDescription(log);

                                    return (
                                        <tr
                                            key={log.id}
                                            className="transition hover:bg-neutral-50/80"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="text-sm font-medium text-neutral-800">
                                                    {time.date}
                                                </p>
                                                <p className="text-xs text-neutral-400">
                                                    {time.time}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                {log.user ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200">
                                                            <AvatarDisplay
                                                                employeeName={
                                                                    log.user
                                                                        .name
                                                                }
                                                            />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="max-w-44 truncate text-sm font-semibold capitalize text-neutral-900">
                                                                {log.user.name}
                                                            </p>
                                                            <p className="text-xs text-neutral-500">
                                                                {log.user.nik ||
                                                                    "-"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm italic text-neutral-400">
                                                        Sistem
                                                    </span>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${meta.style}`}
                                                >
                                                    <EventIcon className="h-3 w-3" />
                                                    {meta.label}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="text-sm font-medium text-neutral-700">
                                                    {shortSubject(
                                                        log.auditable_type,
                                                    ) || "-"}
                                                </p>
                                                {log.auditable_id && (
                                                    <p className="text-xs text-neutral-400">
                                                        #{log.auditable_id}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                <p
                                                    className="line-clamp-2 max-w-xs text-sm text-neutral-600"
                                                    title={description}
                                                >
                                                    {description}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="flex items-center gap-2 font-mono text-xs text-neutral-500">
                                                    <Globe className="h-3.5 w-3.5 text-neutral-400" />
                                                    {log.ip_address || "-"}
                                                </div>
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedLog(log)
                                                    }
                                                    title="Lihat detail"
                                                    aria-label="Lihat detail aktivitas"
                                                    className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:border-[#484D91]/30 hover:bg-[#484D91]/5 hover:text-[#484D91]"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {rows.length === 0 && (
                            <div className="grid min-h-72 place-items-center px-6 py-12 text-center">
                                <div>
                                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-neutral-100 text-neutral-400">
                                        <FileClock className="h-6 w-6" />
                                    </div>
                                    <h2 className="mt-4 font-semibold text-neutral-800">
                                        Belum ada aktivitas
                                    </h2>
                                    <p className="mt-1 text-sm text-neutral-500">
                                        Coba ubah kata pencarian, filter aksi,
                                        atau rentang tanggal.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* PAGINATION */}
                    {logs?.links?.length > 3 && (
                        <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-neutral-500">
                                Menampilkan {logs.from ?? 0}–{logs.to ?? 0} dari{" "}
                                {logs.total ?? 0} aktivitas
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {logs.links.map((link, index) => (
                                    <Link
                                        key={`${link.label}-${index}`}
                                        href={link.url || "#"}
                                        preserveScroll
                                        preserveState
                                        className={`grid min-h-9 min-w-9 place-items-center rounded-lg px-3 text-sm transition ${
                                            link.active
                                                ? "bg-[#282B64] font-semibold text-white"
                                                : link.url
                                                  ? "border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                                                  : "cursor-not-allowed border border-neutral-100 text-neutral-300"
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* DETAIL POPUP */}
            {selectedLog && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setSelectedLog(null);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="audit-detail-title"
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-5 flex items-start justify-between gap-4">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="audit-detail-title"
                                        className="text-xl font-bold text-slate-900"
                                    >
                                        Detail Aktivitas
                                    </h2>
                                    <span
                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${selectedMeta.style}`}
                                    >
                                        {selectedMeta.label}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-slate-500">
                                    {buildDescription(selectedLog)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                ×
                            </button>
                        </div>

                        {/* META INFO */}
                        <div className="grid gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 text-sm sm:grid-cols-2">
                            {[
                                [
                                    "Pengguna",
                                    selectedLog.user
                                        ? `${selectedLog.user.name} (${selectedLog.user.nik || "-"})`
                                        : "Sistem",
                                ],
                                [
                                    "Waktu",
                                    `${selectedTime.date} ${selectedTime.time}`,
                                ],
                                [
                                    "Modul",
                                    shortSubject(selectedLog.auditable_type) ||
                                        "-",
                                ],
                                ["ID Objek", selectedLog.auditable_id || "-"],
                                ["IP Address", selectedLog.ip_address || "-"],
                                ["ID Log", `#${selectedLog.id}`],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                        {label}
                                    </p>
                                    <p className="mt-0.5 break-words font-medium text-neutral-800">
                                        {value}
                                    </p>
                                </div>
                            ))}

                            {selectedLog.auditable_type && (
                                <div className="sm:col-span-2">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Model
                                    </p>
                                    <p className="mt-0.5 break-words font-mono text-xs text-neutral-600">
                                        {selectedLog.auditable_type}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* CHANGES */}
                        <div className="mt-6">
                            <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                                Perubahan Data
                            </h3>

                            {changes.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
                                    Tidak ada perubahan data yang tercatat
                                    untuk aktivitas ini.
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-xl border border-neutral-200">
                                    <table className="min-w-full divide-y divide-neutral-200 text-sm">
                                        <thead className="bg-neutral-50">
                                            <tr>
                                                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                                    Field
                                                </th>
                                                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                                    Sebelum
                                                </th>
                                                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                                    Sesudah
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-100">
                                            {changes.map((row) => (
                                                <tr
                                                    key={row.field}
                                                    className={
                                                        row.changed
                                                            ? "bg-amber-50/40"
                                                            : ""
                                                    }
                                                >
                                                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-medium text-neutral-700">
                                                        {row.field}
                                                    </td>
                                                    <td className="break-all px-4 py-2.5 text-neutral-500">
                                                        <span
                                                            className={
                                                                row.changed &&
                                                                row.old !==
                                                                    undefined
                                                                    ? "rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 line-through decoration-rose-300"
                                                                    : ""
                                                            }
                                                        >
                                                            {formatValue(
                                                                row.field,
                                                                row.old,
                                                            )}
                                                        </span>
                                                    </td>
                                                    <td className="break-all px-4 py-2.5 text-neutral-800">
                                                        <span
                                                            className={
                                                                row.changed &&
                                                                row.new !==
                                                                    undefined
                                                                    ? "rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700"
                                                                    : ""
                                                            }
                                                        >
                                                            {formatValue(
                                                                row.field,
                                                                row.new,
                                                            )}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end border-t border-neutral-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="h-10 rounded-xl bg-neutral-100 px-5 text-sm font-semibold text-neutral-700 hover:bg-neutral-200"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
