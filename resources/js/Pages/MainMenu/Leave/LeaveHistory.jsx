import AvatarDisplay from "@/Components/reusable/Avatar";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { ArrowRight, X } from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";

// Reusable date formatter instance
const ID_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
});

const sanitize = (value) =>
    String(value ?? "")
        .toLowerCase()
        .trim();

function formatDate(value) {
    if (!value) return "—";
    const datePart = String(value).slice(0, 10);
    const date = new Date(`${datePart}T00:00:00`);
    return Number.isNaN(date.getTime()) ? "—" : ID_DATE_FORMATTER.format(date);
}

// Safe tab-napping-resistant link opener
const safeOpenWindow = (url) => {
    if (typeof url !== "string" || !url) return;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) win.opener = null;
};

// Safe decoder for Laravel pagination entities (prevents dangerouslySetInnerHTML XSS)
function decodePaginationLabel(label) {
    if (!label) return "";
    return label
        .replace(/&laquo;/g, "«")
        .replace(/&raquo;/g, "»")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">");
}

const statusOptions = [
    { value: "all", label: "Semua" },
    { value: "pending", label: "Menunggu" },
    { value: "approved", label: "Disetujui" },
    { value: "rejected", label: "Ditolak" },
];

const Badge = memo(function Badge({ status }) {
    const normalized = sanitize(status);
    const styles = {
        pending: "bg-amber-50 text-amber-700 ring-amber-200",
        waiting: "bg-slate-100 text-slate-600 ring-slate-200",
        approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        rejected: "bg-rose-50 text-rose-700 ring-rose-200",
    };
    const labels = {
        pending: "Perlu tindakan",
        waiting: "Menunggu giliran",
        approved: "Disetujui",
        rejected: "Ditolak",
    };
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[normalized] ?? styles.waiting}`}
        >
            {labels[normalized] ?? status}
        </span>
    );
});

const CategoryTag = memo(function CategoryTag({ label }) {
    return (
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
            {label}
        </span>
    );
});

// Single Unified Modal with Escape Listener & Proper Trapping
const HistoryModal = memo(function HistoryModal({ selected, onClose }) {
    useEffect(() => {
        if (!selected) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selected, onClose]);

    if (!selected) return null;

    let category = "Detail Pengajuan";
    let title = "Karyawan";
    let subtitle = "—";
    let gridData = [];
    let noteTitle = "Alasan";
    let noteContent = "—";
    let approvals = [];

    if (selected.requestType === "leave") {
        const emp = selected.user_leave_request;
        category = "Detail Pengajuan Cuti";
        title = emp?.name ?? "Karyawan";
        subtitle = `${emp?.position_name ?? "—"} · ${emp?.office ?? "—"}`;
        gridData = [
            {
                label: "Jenis cuti",
                value: selected?.leave_type?.name ?? "Cuti",
                capitalize: true,
            },
            { label: "Durasi", value: `${selected?.total_days ?? "—"} hari` },
            { label: "Mulai cuti", value: formatDate(selected?.start_date) },
            {
                label: "Kembali bekerja",
                value: formatDate(selected?.return_to_work_date),
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected?.submitted_at ?? selected?.created_at),
            },
            { label: "Status Anda", isBadge: true, value: selected.status },
        ];
        noteTitle = "Alasan cuti";
        noteContent = selected?.leave_details || "—";
        approvals = Array.isArray(selected?.approvals)
            ? selected.approvals
            : [];
    } else if (selected.requestType === "rebalance") {
        const req = selected.rebalance_request;
        category = "Detail Perubahan Cuti";
        title = req?.name ?? "Karyawan";
        subtitle = `${req?.position_name ?? "—"} · ${req?.office ?? "—"}`;
        gridData = [
            {
                label: "Jenis pengajuan",
                value:
                    selected.type === "Reset"
                        ? "Reset Cuti"
                        : (selected.type ?? "Perubahan Cuti"),
                capitalize: true,
            },
            { label: "Status Anda", isBadge: true, value: selected.status },
            {
                label: "Jabatan",
                value:
                    selected.hierarchy === "all"
                        ? "Semua"
                        : (selected.hierarchy ?? "—"),
                capitalize: true,
            },
            {
                label: "Saldo cuti menjadi",
                value: `${selected.amount ?? "—"} hari`,
                highlight: true,
            },
            {
                label: "Target Perubahan",
                value:
                    selected.adjustment_user === "all"
                        ? "Semua"
                        : (selected.adjustment_user_data?.name ?? "—"),
                capitalize: true,
                highlight: true,
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected.created_at),
            },
        ];
        noteTitle = "Alasan perubahan";
        noteContent = selected.reason || "Tidak ada alasan";
    } else if (selected.requestType === "hierarchy") {
        const req = selected.rebalance_request;
        category = "Detail Perubahan Hak Cuti Hirarki";
        title =
            selected?.hierarchy?.hierarchy_name ??
            selected?.hierarchy ??
            "Hirarki";
        subtitle = `Diajukan oleh: ${req?.name ?? "Karyawan"}`;
        gridData = [
            {
                label: "Jabatan / Jenjang",
                value:
                    selected?.hierarchy?.hierarchy_name ??
                    selected?.hierarchy ??
                    "—",
                capitalize: true,
            },
            { label: "Status", isBadge: true, value: selected.status },
            {
                label: "Hak Cuti Awal",
                value: `${selected?.amount_before ?? "—"} hari`,
            },
            {
                label: "Hak Cuti Baru",
                value: `${selected?.amount_after ?? selected?.amount ?? "—"} hari`,
                highlight: true,
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected.created_at),
            },
        ];
        noteTitle = "Alasan perubahan";
        noteContent = selected.reason || "Tidak ada alasan yang dicantumkan.";
    } else if (selected.requestType === "permission") {
        const emp = selected.user_permission_request;
        category = "Detail Pengajuan Izin / Sakit";
        title = emp?.name ?? "Karyawan";
        subtitle = `${emp?.position_name ?? "—"} · ${emp?.office ?? "—"}`;
        gridData = [
            {
                label: "Mulai",
                value: formatDate(selected.permission_date_from),
            },
            {
                label: "Sampai",
                value: formatDate(selected.permission_date_to),
            },
            {
                label: "Waktu",
                value: `${selected.permission_time_from ?? "—"} - ${selected.permission_time_to ?? "—"}`,
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected.submitted_at ?? selected.created_at),
            },
            { label: "Status Anda", isBadge: true, value: selected.status },
        ];
        noteTitle = "Alasan";
        noteContent = selected.purpose_of_permission || "—";
    } else if (selected.requestType === "overtime") {
        const emp = selected.overtime_employee;
        category = "Detail Pengajuan Lembur";
        title = emp?.name ?? "Karyawan";
        subtitle = `${emp?.position_name ?? "—"} · ${emp?.office ?? "—"}`;
        gridData = [
            {
                label: "Tanggal lembur",
                value: formatDate(selected.overtime_date),
            },
            {
                label: "Waktu lembur",
                value: `${selected.start_time ?? "—"} - ${selected.end_time ?? "—"}`,
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected.created_at),
            },
            { label: "Status Anda", isBadge: true, value: selected.status },
        ];
        noteTitle = "Deskripsi tugas";
        noteContent = selected.task_description || "—";
    } else if (selected.requestType === "quizRequest") {
        category = "Detail Pengajuan Partisipasi Quiz";
        title = selected?.username ?? "Karyawan";
        subtitle = `Guest · ${selected?.requestor_user?.position_name ?? "—"}`;
        gridData = [
            {
                label: "Topik Kuis",
                value: selected?.quiz_details?.title ?? "—",
            },
            {
                label: "Tanggal pengajuan",
                value: formatDate(selected?.created_at),
            },
            { label: "Status Anda", isBadge: true, value: selected.status },
        ];
        noteTitle = "Deskripsi kuis";
        noteContent = selected?.quiz_details?.description || "—";
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">
                            {category}
                        </p>
                        <h2 className="mt-1 text-xl font-bold capitalize text-slate-900">
                            {title}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {subtitle}
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Tutup"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="mt-6 space-y-5">
                    <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                        {gridData.map((item, idx) => (
                            <div key={idx}>
                                <p className="text-xs text-slate-500">
                                    {item.label}
                                </p>
                                {item.isBadge ? (
                                    <div className="mt-1">
                                        <Badge status={item.value} />
                                    </div>
                                ) : (
                                    <p
                                        className={`mt-1 font-semibold ${item.capitalize ? "capitalize" : ""} ${item.highlight ? "text-rose-700" : "text-slate-900"}`}
                                    >
                                        {item.value}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            {noteTitle}
                        </p>
                        <div className="mt-2 rounded-xl bg-slate-50 p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                {noteContent}
                            </p>
                        </div>
                    </div>

                    {selected?.handover_notes && (
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Catatan serah terima
                            </p>
                            <div className="mt-2 rounded-xl bg-slate-50 p-4">
                                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                    {selected.handover_notes}
                                </p>
                            </div>
                        </div>
                    )}

                    {approvals.length > 0 && (
                        <div className="border-t border-slate-100 pt-5">
                            <p className="mb-3 text-sm font-semibold text-slate-900">
                                Alur persetujuan
                            </p>
                            <div className="space-y-4">
                                {[...approvals]
                                    .sort(
                                        (a, b) =>
                                            (a.step_order ?? 0) -
                                            (b.step_order ?? 0),
                                    )
                                    .map((step) => (
                                        <div
                                            key={step.id}
                                            className="flex items-center justify-between gap-3 text-sm"
                                        >
                                            <div className="flex flex-col gap-1.5">
                                                <p className="text-xs uppercase tracking-wider text-slate-400">
                                                    Persetujuan{" "}
                                                    {step.step_order}
                                                </p>
                                                <div className="flex items-center gap-3">
                                                    <AvatarDisplay
                                                        employeeName={
                                                            step.approver
                                                                ?.name ??
                                                            "Approver"
                                                        }
                                                        className="h-9 w-9 text-xs"
                                                    />
                                                    <div>
                                                        <p className="font-semibold capitalize text-slate-900">
                                                            {step.approver
                                                                ?.name ??
                                                                "Approver"}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {step.approver
                                                                ?.position_name ??
                                                                "—"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <Badge status={step.status} />
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
});

// Memoized Card Item Renderer
const HistoryItemCard = memo(function HistoryItemCard({
    item,
    isDireksi,
    onSelect,
}) {
    const handlePdfClick = (e, routeName, id) => {
        e.stopPropagation();
        if (typeof route === "function" && id) {
            safeOpenWindow(route(routeName, encodeURIComponent(id)));
        }
    };

    if (item.requestType === "leave") {
        const leave = item;
        const employee = leave?.user_leave_request;
        const leaveType = leave?.leave_type;

        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-slate-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={employee?.name ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {employee?.name ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {employee?.position_name ?? "—"} ·{" "}
                                {employee?.office ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approver?.name && isDireksi && (
                            <CategoryTag label={item.approver.name} />
                        )}
                        <CategoryTag label="Cuti" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Jenis pengajuan
                            </p>
                            <p className="mt-1 font-semibold capitalize text-slate-900">
                                {leaveType?.name ?? "Pengajuan"}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Durasi
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {leave?.total_days ?? "—"} hari
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                        <div>
                            <span className="text-xs text-slate-400">
                                Mulai
                            </span>
                            <p className="font-medium">
                                {formatDate(leave?.start_date)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Kembali bekerja
                            </span>
                            <p className="font-medium">
                                {formatDate(leave?.return_to_work_date)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Tahap
                            </span>
                            <p className="font-medium">
                                Persetujuan {item.step_order ?? "—"} dari 2
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                        Diajukan{" "}
                        <span className="font-medium text-slate-500">
                            {formatDate(leave?.submitted_at ?? item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        {item.id && (
                            <button
                                type="button"
                                onClick={(e) =>
                                    handlePdfClick(
                                        e,
                                        "leave-requests.pdf",
                                        item.id,
                                    )
                                }
                                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Export Data
                            </button>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white group-hover:bg-blue-700">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (item.requestType === "rebalance") {
        const requester = item.rebalance_request;

        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-rose-200 bg-rose-50 p-5 text-left transition hover:border-rose-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={requester?.name ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {requester?.name ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {requester?.position_name ?? "—"} ·{" "}
                                {requester?.office ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approver?.name && isDireksi && (
                            <CategoryTag label={item.approver.name} />
                        )}
                        <CategoryTag label="Penyesuaian Cuti" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-rose-100 bg-white/60 p-4">
                    <div className="flex items-start justify-between gap-6">
                        <div className="flex min-w-0 flex-wrap gap-8">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                    Jenis
                                </p>
                                <p className="mt-1 font-semibold capitalize text-slate-900">
                                    {item.type === "Reset"
                                        ? "Reset Cuti"
                                        : item.type}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                    Jabatan
                                </p>
                                <p className="mt-1 font-semibold capitalize text-slate-900">
                                    {item.hierarchy === "all"
                                        ? "Semua"
                                        : (item.hierarchy ?? "—")}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                    Target
                                </p>
                                <p className="mt-1 font-semibold capitalize text-slate-900">
                                    {item.adjustment_user === "all"
                                        ? "Semua"
                                        : (item.adjustment_user_data?.name ??
                                          "—")}
                                </p>
                            </div>
                        </div>
                        <div className="shrink-0 text-right">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                {item.adjustment_user === "all" &&
                                item.hierarchy === "all"
                                    ? "Penyesuaian"
                                    : "Menjadi"}
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {item.amount} hari
                            </p>
                        </div>
                    </div>
                    {item.reason && (
                        <p className="mt-3 border-t border-rose-100 pt-3 text-sm text-slate-700">
                            {item.reason}
                        </p>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-600">
                            {formatDate(item.created_at)}
                        </span>
                    </p>
                    <span className="text-sm font-semibold text-rose-700">
                        Lihat detail →
                    </span>
                </div>
            </div>
        );
    }

    if (item.requestType === "hierarchy") {
        const req = item.rebalance_request;

        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 text-left transition hover:border-indigo-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={req?.name ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {req?.name ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {req?.position_name ?? "—"} ·{" "}
                                {req?.office ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approver?.name && isDireksi && (
                            <CategoryTag label={item.approver.name} />
                        )}
                        <CategoryTag label="Perubahan Hirarki" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 flex items-start justify-between gap-6 rounded-xl border border-indigo-100 bg-white/70 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                            Jenis
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            Perubahan Cuti{" "}
                            {item.hierarchy?.hierarchy_name ??
                                item.hierarchy ??
                                ""}
                        </p>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                            Perubahan Hak Cuti
                        </p>
                        <p className="mt-1 flex items-center justify-end gap-2 font-semibold text-slate-900">
                            {item.amount_before ?? "—"}{" "}
                            <ArrowRight className="h-4 w-4" />{" "}
                            {item.amount_after ?? item.amount ?? "—"} hari
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-600">
                            {formatDate(item.created_at)}
                        </span>
                    </p>
                    <span className="text-sm font-semibold text-indigo-700">
                        Lihat detail →
                    </span>
                </div>
            </div>
        );
    }

    if (item.requestType === "permission") {
        const requester = item.user_permission_request;

        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-blue-200 bg-blue-50 p-5 text-left transition hover:border-blue-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={requester?.name ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {requester?.name ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {requester?.position_name ?? "—"} ·{" "}
                                {requester?.office ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approved_id?.name && isDireksi && (
                            <CategoryTag label={item.approved_id.name} />
                        )}
                        <CategoryTag label="Izin / Sakit" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-blue-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                            Alasan
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {item.purpose_of_permission || "—"}
                        </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-slate-600">
                        <div>
                            <span className="text-xs text-slate-400">
                                Mulai
                            </span>
                            <p className="font-medium">
                                {formatDate(item.permission_date_from)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Sampai
                            </span>
                            <p className="font-medium">
                                {formatDate(item.permission_date_to)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Waktu
                            </span>
                            <p className="font-medium">
                                {item.permission_time_from ?? "—"} -{" "}
                                {item.permission_time_to ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(item.submitted_at ?? item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        {item.id && (
                            <button
                                type="button"
                                onClick={(e) =>
                                    handlePdfClick(
                                        e,
                                        "permission-requests.pdf",
                                        item.id,
                                    )
                                }
                                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Export Data
                            </button>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white group-hover:bg-blue-700">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (item.requestType === "overtime") {
        const emp = item.overtime_employee;

        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-violet-200 bg-violet-50 p-5 text-left transition hover:border-violet-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={emp?.name ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {emp?.name ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {emp?.position_name ?? "—"} ·{" "}
                                {emp?.office ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approver_id?.name && isDireksi && (
                            <CategoryTag label={item.approver_id.name} />
                        )}
                        <CategoryTag label="Lembur" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-violet-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500">
                            Deskripsi Tugas
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {item.task_description ?? "—"}
                        </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-slate-600">
                        <div>
                            <span className="text-xs text-slate-400">
                                Tanggal
                            </span>
                            <p className="font-medium">
                                {formatDate(item.overtime_date)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Waktu
                            </span>
                            <p className="font-medium">
                                {item.start_time ?? "—"} -{" "}
                                {item.end_time ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        {item.id && (
                            <button
                                type="button"
                                onClick={(e) =>
                                    handlePdfClick(
                                        e,
                                        "overtime-requests.pdf",
                                        item.id,
                                    )
                                }
                                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Export Data
                            </button>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white group-hover:bg-violet-700">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (item.requestType === "quizRequest") {
        return (
            <div
                onClick={() => onSelect(item)}
                className="group cursor-pointer rounded-2xl border border-teal-200 bg-teal-50 p-5 text-left transition hover:border-teal-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={item?.username ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {item?.username ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                Guest ·{" "}
                                {item?.requestor_user?.position_name ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {item.approver_id?.name && isDireksi && (
                            <CategoryTag label={item.approver_id.name} />
                        )}
                        <CategoryTag label="Quiz" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-teal-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-500">
                            Nama Quiz
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {item?.quiz_details?.title ?? "—"}
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(item.created_at)}
                        </span>
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white group-hover:bg-teal-700">
                        Lihat detail →
                    </span>
                </div>
            </div>
        );
    }

    return null;
});

export default function LeaveHistory({
    history = { data: [], links: [] },
    filters = { status: "all" },
    counts = {},
}) {
    const user = usePage().props.auth?.user;
    const isDireksi = user?.hierarchy === "Direksi";
    const [selected, setSelected] = useState(null);

    const changeStatus = useCallback((status) => {
        router.get(
            "/riwayat",
            { status },
            {
                preserveState: true,
                replace: true,
            },
        );
    }, []);

    const handleSelect = useCallback((item) => setSelected(item), []);
    const handleCloseModal = useCallback(() => setSelected(null), []);

    const historyData = useMemo(
        () => (Array.isArray(history?.data) ? history.data : []),
        [history?.data],
    );
    const paginationLinks = useMemo(
        () => (Array.isArray(history?.links) ? history.links : []),
        [history?.links],
    );

    return (
        <AuthenticatedLayout>
            <Head title="Riwayat Cuti" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-7 py-8">
                    <header className="border-b border-neutral-300 pb-5">
                        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark">
                            <span className="h-2 w-2 rounded-full bg-brand-primary" />{" "}
                            Manajemen SDM
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
                            Riwayat Pengajuan Cuti
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Tinjau seluruh pengajuan riwayat cuti, izin, lembur,
                            dan penyesuaian hak cuti Anda.
                        </p>
                    </header>

                    {/* Filter Cards */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => changeStatus(option.value)}
                                className={`rounded-2xl border p-4 text-left transition ${
                                    filters.status === option.value
                                        ? "border-brand-dark bg-brand-primary/10 ring-1 ring-brand-dark"
                                        : "border-slate-200 bg-white hover:border-brand-primary/40"
                                }`}
                            >
                                <p className="text-sm text-slate-500">
                                    {option.label}
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-900">
                                    {counts[option.value] ?? 0}
                                </p>
                            </button>
                        ))}
                    </div>

                    {/* Header Strip */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Daftar pengajuan
                                </h2>
                                <p className="text-xs text-slate-500">
                                    {history.total ?? 0} pengajuan ditemukan
                                </p>
                            </div>

                            <Link
                                href="/pengajuan-cuti"
                                className="rounded-xl bg-brand-dark px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                            >
                                + Ajukan cuti
                            </Link>
                        </div>
                    </div>

                    {/* Items List */}
                    {historyData.length > 0 ? (
                        <div className="flex flex-col gap-4">
                            {historyData.map((item) => (
                                <HistoryItemCard
                                    key={`${item.requestType}-${item.id}`}
                                    item={item}
                                    isDireksi={isDireksi}
                                    onSelect={handleSelect}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-16 text-center">
                            <p className="text-base font-semibold text-slate-800">
                                Belum ada pengajuan
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Pengajuan dengan status ini belum ditemukan.
                            </p>
                        </div>
                    )}

                    {/* Hardened Pagination */}
                    {paginationLinks.length > 3 && (
                        <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-neutral-500">
                                Menampilkan {history.from ?? 0}–
                                {history.to ?? 0} dari {history.total ?? 0} data
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {paginationLinks.map((link, index) => {
                                    const cleanLabel = decodePaginationLabel(
                                        link.label,
                                    );

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={`${link.label}-${index}`}
                                                className="grid min-h-9 min-w-9 cursor-not-allowed place-items-center rounded-lg border border-neutral-100 px-3 text-sm text-neutral-300"
                                            >
                                                {cleanLabel}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            preserveScroll
                                            preserveState
                                            className={`grid min-h-9 min-w-9 place-items-center rounded-lg px-3 text-sm transition ${
                                                link.active
                                                    ? "bg-[#282B64] font-semibold text-white"
                                                    : "border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                                            }`}
                                        >
                                            {cleanLabel}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Read-Only Modal */}
            <HistoryModal selected={selected} onClose={handleCloseModal} />
        </AuthenticatedLayout>
    );
}