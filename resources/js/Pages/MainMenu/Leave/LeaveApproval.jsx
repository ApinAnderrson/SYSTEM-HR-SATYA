import AvatarDisplay from "@/Components/reusable/Avatar";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, usePage } from "@inertiajs/react";
import axios from "axios";
import { ArrowRight, Check } from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

// Reusable date formatter
const ID_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

const sanitize = (val) =>
    String(val ?? "")
        .toLowerCase()
        .trim();

const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(String(value).replace(" ", "T"));
    return Number.isNaN(date.getTime())
        ? String(value)
        : ID_DATE_FORMATTER.format(date);
};

const safeOpenWindow = (url) => {
    if (typeof url !== "string" || !url) return;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) win.opener = null;
};

// Hardened Endpoint Mapping
const ACTION_CONFIG = {
    leave: {
        approve: {
            url: (id) => `/persetujuan-cuti/${encodeURIComponent(id)}`,
            message: "Berhasil menyetujui cuti.",
            error: "Gagal menyetujui cuti.",
        },
        reject: {
            url: (id) => `/penolakan-cuti/${encodeURIComponent(id)}`,
            message: "Berhasil menolak cuti.",
            error: "Gagal menolak cuti.",
        },
    },
    rebalance: {
        all: {
            approve: {
                url: (id) =>
                    `/persetujuan-penambahan-pengurangan-cuti-semua-karyawan/${encodeURIComponent(id)}`,
                message: "Berhasil menyetujui perubahan cuti semua karyawan.",
                error: "Gagal menyetujui perubahan cuti.",
            },
            reject: {
                url: (id) =>
                    `/penolakan-penambahan-pengurangan-cuti-semua-karyawan/${encodeURIComponent(id)}`,
                message: "Berhasil menolak perubahan cuti semua karyawan.",
                error: "Gagal menolak perubahan cuti.",
            },
        },
        rebalance: {
            approve: {
                url: (id) =>
                    `/persetujuan-reset-saldo-cuti/${encodeURIComponent(id)}`,
                message: "Berhasil menyetujui reset saldo.",
                error: "Gagal menyetujui reset saldo.",
            },
            reject: {
                url: (id) =>
                    `/penolakan-reset-saldo-cuti/${encodeURIComponent(id)}`,
                message: "Berhasil menolak reset saldo.",
                error: "Gagal menolak reset saldo.",
            },
        },
        employee: {
            approve: {
                url: (id) =>
                    `/persetujuan-perubahan-saldo-cuti-karyawan/${encodeURIComponent(id)}`,
                message: "Berhasil menyetujui perubahan cuti karyawan.",
                error: "Gagal menyetujui perubahan cuti karyawan.",
            },
            reject: {
                url: (id) =>
                    `/penolakan-perubahan-saldo-cuti-karyawan/${encodeURIComponent(id)}`,
                message: "Berhasil menolak perubahan cuti karyawan.",
                error: "Gagal menolak perubahan cuti karyawan.",
            },
        },
    },
    hierarchy: {
        approve: {
            url: (id) =>
                `/persetujuan-perubahan-saldo-cuti-hierarchy/${encodeURIComponent(id)}`,
            message: "Berhasil menyetujui perubahan saldo hirarki.",
            error: "Gagal menyetujui perubahan.",
        },
        reject: {
            url: (id) =>
                `/penolakan-perubahan-saldo-cuti-hierarchy/${encodeURIComponent(id)}`,
            message: "Berhasil menolak perubahan saldo hirarki.",
            error: "Gagal menolak perubahan.",
        },
    },
    permission: {
        approve: {
            url: (id) => `/persetujuan-izin-sakit/${encodeURIComponent(id)}`,
            message: "Berhasil menyetujui izin / sakit.",
            error: "Gagal menyetujui izin / sakit.",
        },
        reject: {
            url: (id) => `/penolakan-izin-sakit/${encodeURIComponent(id)}`,
            message: "Berhasil menolak izin / sakit.",
            error: "Gagal menolak izin / sakit.",
        },
    },
    overtime: {
        approve: {
            url: (id) => `/persetujuan-lembur/${encodeURIComponent(id)}`,
            message: "Berhasil menyetujui lembur.",
            error: "Gagal menyetujui lembur.",
        },
        reject: {
            url: (id) => `/penolakan-lembur/${encodeURIComponent(id)}`,
            message: "Berhasil menolak lembur.",
            error: "Gagal menolak lembur.",
        },
    },
    quizRequest: {
        approve: {
            url: (id) => `/persetujuan-pengajuan-kuis/${encodeURIComponent(id)}`,
            message: "Berhasil menyetujui lembur.",
            error: "Gagal menyetujui lembur.",
        },
        reject: {
            url: (id) => `/penolakan-pengajuan-kuis/${encodeURIComponent(id)}`,
            message: "Berhasil menolak lembur.",
            error: "Gagal menolak lembur.",
        },
    },
};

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

// Memoized Approval Card[cite: 1]
const ApprovalCard = memo(function ApprovalCard({ item, isDireksi, onSelect }) {
    const handlePdfClick = (e, routeName, id) => {
        e.stopPropagation();
        if (typeof route === "function" && id) {
            safeOpenWindow(route(routeName, encodeURIComponent(id)));
        }
    };

    if (item.dataType === "leave") {
        const leave = item.leave_request;
        const emp = leave?.user_leave_request;
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-slate-300 hover:shadow-md"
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
                    <div className="flex gap-3 capitalize">
                        {item.approver && isDireksi && (
                            <Badge status={item.approver.name ?? ""} />
                        )}
                        <Badge status="Cuti" />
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
                                {leave?.leave_type?.name ?? "Pengajuan"}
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
                        <button
                            type="button"
                            onClick={(e) =>
                                handlePdfClick(
                                    e,
                                    "leave-requests.pdf",
                                    item.leave_request_id,
                                )
                            }
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Export Data
                        </button>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white group-hover:bg-blue-700">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (item.dataType === "rebalance") {
        const req = item.rebalance_request;
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-rose-200 bg-rose-50 p-5 text-left transition hover:border-rose-300 hover:shadow-md"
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
                    <div className="flex gap-3 capitalize">
                        {item.approver && isDireksi && (
                            <Badge status={item.approver.name ?? ""} />
                        )}
                        <Badge status="Penyesuaian Cuti" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-rose-100 bg-white/60 p-4">
                    <div className="flex items-start justify-between gap-6">
                        <div className="flex min-w-0 gap-8">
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
                                        : item.hierarchy}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                    Target
                                </p>
                                <p className="mt-1 font-semibold capitalize text-slate-900">
                                    {item.adjustment_user === "all"
                                        ? "Semua"
                                        : item.adjustment_user_data?.name}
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

    if (item.dataType === "hierarchy") {
        const req = item.rebalance_request;
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 text-left transition hover:border-indigo-300 hover:shadow-md"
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
                    <div className="flex gap-3 capitalize">
                        {item.approver && isDireksi && (
                            <Badge status={item.approver.name ?? ""} />
                        )}
                        <Badge status="Perubahan Hirarki" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-indigo-100 bg-white/70 p-4 flex items-start justify-between gap-6">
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

    if (item.dataType === "permission") {
        const req = item.permission_request;
        const emp = req?.user_permission_request;
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-blue-200 bg-blue-50 p-5 text-left transition hover:border-blue-300 hover:shadow-md"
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
                    <div className="flex gap-3 capitalize">
                        {item.approved_id && isDireksi && (
                            <Badge status={item.approved_id.name ?? ""} />
                        )}
                        <Badge status="Izin / Sakit" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-blue-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                            Alasan
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {req?.purpose_of_permission ?? "—"}
                        </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-slate-600">
                        <div>
                            <span className="text-xs text-slate-400">
                                Mulai
                            </span>
                            <p className="font-medium">
                                {formatDate(req?.permission_date_from)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Sampai
                            </span>
                            <p className="font-medium">
                                {formatDate(req?.permission_date_to)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Waktu
                            </span>
                            <p className="font-medium">
                                {req?.permission_time_from ?? "—"} -{" "}
                                {req?.permission_time_to ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(req?.submitted_at ?? item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) =>
                                handlePdfClick(
                                    e,
                                    "permission-requests.pdf",
                                    req?.id,
                                )
                            }
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Export Data
                        </button>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (item.dataType === "overtime") {
        const req = item.overtime_request;
        const emp = req?.overtime_employee;
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-violet-200 bg-violet-50 p-5 text-left transition hover:border-violet-300 hover:shadow-md"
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
                    <div className="flex gap-3 capitalize">
                        {item.approver_id && isDireksi && (
                            <Badge status={item.approver_id.name ?? ""} />
                        )}
                        <Badge status="Lembur" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-violet-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500">
                            Deskripsi Tugas
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {req?.task_description ?? "—"}
                        </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-slate-600">
                        <div>
                            <span className="text-xs text-slate-400">
                                Tanggal
                            </span>
                            <p className="font-medium">
                                {formatDate(req?.overtime_date)}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400">
                                Waktu
                            </span>
                            <p className="font-medium">
                                {req?.start_time ?? "—"} -{" "}
                                {req?.end_time ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(req?.created_at ?? item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) =>
                                handlePdfClick(
                                    e,
                                    "overtime-requests.pdf",
                                    req?.id,
                                )
                            }
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Export Data
                        </button>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }
    
    if (item.dataType === "quizRequest") {
        const req = item.quiz_request_id;
        const emp = req?.user_id_details;
        console.log(item, req, emp)
        return (
            <div
                onClick={() => onSelect(item)}
                className="cursor-pointer group w-full rounded-2xl border border-teal-200 bg-teal-50 p-5 text-left transition hover:border-teal-300 hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <AvatarDisplay
                            employeeName={req?.username ?? "Karyawan"}
                            className="h-11 w-11 shrink-0 text-sm"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-slate-900">
                                {req?.username ?? "Karyawan"}
                            </p>
                            <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                                {"Guest"} ·{" "}
                                {req?.requestor_user?.position_name ?? "—"}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3 capitalize">
                        {item.approver_id && isDireksi && (
                            <Badge status={item.approver_id.name ?? ""} />
                        )}
                        <Badge status="Quiz" />
                        <Badge status={item.status} />
                    </div>
                </div>

                <div className="mt-5 rounded-xl border border-teal-100 bg-white/60 p-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-500">
                            Nama Quiz
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {req?.quiz_details?.title ?? "—"}
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                        Diajukan{" "}
                        <span className="font-medium text-slate-700">
                            {formatDate(req?.created_at ?? item.created_at)}
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) =>
                                handlePdfClick(
                                    e,
                                    "overtime-requests.pdf",
                                    req?.id,
                                )
                            }
                            className="inline-flex items-center rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Export Data
                        </button>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white">
                            Lihat detail →
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return null;
});

// Modal Shell[cite: 1]
function ModalShell({
    isOpen,
    onClose,
    title,
    category,
    subtitle,
    children,
    onApprove,
    onReject,
    approveLabel = "Setujui",
    rejectLabel = "Tolak",
    canAction = true,
}) {
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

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
                        {category && (
                            <p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">
                                {category}
                            </p>
                        )}
                        <h2 className="mt-1 text-xl font-bold capitalize text-slate-900">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="mt-1 text-sm text-slate-500">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                    >
                        ×
                    </button>
                </div>

                <div className="mt-6 space-y-5">{children}</div>

                {canAction && (
                    <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            onClick={onReject}
                            className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                        >
                            {rejectLabel}
                        </button>
                        <button
                            type="button"
                            onClick={onApprove}
                            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                        >
                            {approveLabel}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function LeaveApproval({ approvals, counts, filters }) {
    const user = usePage().props.auth?.user;
    const isDireksi = user?.hierarchy === "Direksi";

    const currentStatus = filters?.status ?? "pending";
    const [selected, setSelected] = useState(null);

    const [popup, setPopup]= useState('');

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Items array comes directly from Laravel LengthAwarePaginator
    const items = approvals?.data ?? [];
    const pagination = {
        currentPage: approvals?.current_page ?? 1,
        lastPage: approvals?.last_page ?? 1,
        total: approvals?.total ?? 0,
        from: approvals?.from ?? 0,
        to: approvals?.to ?? 0,
    };

    // Tab Change triggers partial Inertia reload
    const handleTabChange = useCallback((status) => {
        router.get(
            window.location.pathname,
            { status, page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, []);

    // Page Change
    const handlePageChange = useCallback(
        (page) => {
            router.get(
                window.location.pathname,
                { status: currentStatus, page },
                { preserveState: true, preserveScroll: true },
            );
        },
        [currentStatus],
    );

    // Stable selection callback[cite: 1]
    const handleSelect = useCallback((item) => {
        setSelected(item);
    }, []);

    // Protected action execution[cite: 1]
    const handleAction = useCallback(
        (actionType) => {
            if (!selected || !selected.id) return;

            let target = ACTION_CONFIG[selected.dataType];
            if (selected.dataType === "rebalance") {
                const isAll =
                    selected.adjustment_user === "all" &&
                    selected.hierarchy === "all";
                target = isAll
                    ? target.all
                    : selected.adjustment_user === "all"
                      ? target.rebalance
                      : target.employee;
            }

            const config = target?.[actionType];
            if (!config) return;

            router.put(
                config.url(selected.id),
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setSelected(null);
                        toast.success(config.message);
                    },
                    onError: () => toast.error(config.error),
                },
            );
        },
        [selected],
    );

    const isActionable = useMemo(() => {
        if (!selected) return false;
        const s = sanitize(selected.status);
        return s !== "rejected" && s !== "approved";
    }, [selected]);

    function submit(e) {
        e.preventDefault();

        const query = new URLSearchParams({
            date_from: startDate,
            date_end: endDate,
        }).toString();

        const url = `/data-pengajuan-karyawan?${query}`;

        window.open(url, "_blank", "noopener,noreferrer");
    }


    return (
        <AuthenticatedLayout>
            <Head title="Persetujuan Cuti" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-7 py-8">
                    <header className="border-b border-neutral-300 pb-5">
                        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark">
                            <span className="h-2 w-2 rounded-full bg-brand-primary" />{" "}
                            Manajemen SDM
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
                            Persetujuan Cuti
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Tinjau pengajuan yang ditujukan kepada Anda dan
                            pantau proses persetujuannya.
                        </p>
                    </header>

                    {/* Quick Metric Tiles (Loaded directly from SQL count) */}
                    <div className="grid gap-4 sm:grid-cols-4 border-b border-neutral-300 pb-8">
                        {[
                            {
                                label: "Perlu tindakan",
                                count: counts?.pending ?? 0,
                                tone: "text-amber-700 bg-amber-100",
                            },
                            {
                                label: "Menunggu giliran",
                                count: counts?.waiting ?? 0,
                                tone: "text-brand-dark bg-brand-dark/20",
                            },
                            {
                                label: "Selesai ditinjau",
                                count: counts?.approved ?? 0,
                                tone: "text-emerald-800 bg-emerald-100",
                            },
                            {
                                label: "Ditolak",
                                count: counts?.rejected ?? 0,
                                tone: "text-red-800 bg-red-100",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <span
                                    className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${item.tone}`}
                                >
                                    {item.label}
                                </span>
                                <p className="mt-3 text-3xl font-bold tabular-nums">
                                    {item.count}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    pengajuan cuti
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Request Tabs & Listing */}
                    <section className="bg-white w-full min-h-[120px] shadow-sm rounded-2xl pb-6">
                        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 pt-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="w-full">
                                <div className="flex justify-between flex-row w-full items-end">
                                    <div>
                                        <h2 className="text-lg font-semibold">
                                            Daftar pengajuan
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Hanya pengajuan yang mencantumkan
                                            Anda sebagai approver.
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setPopup("export")}
                                        className="inline-flex min-h-11 h-fit items-center justify-center gap-2 rounded-lg border border-[#282B64] bg-[#282B64] px-8 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#282B64] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#282B64]"
                                    >
                                        {/* <Plu className="w-4 h-4" /> */}
                                        Export
                                    </button>
                                </div>

                                <div className="mt-5 flex gap-5 overflow-x-auto">
                                    {[
                                        [
                                            "pending",
                                            "Perlu tindakan",
                                            counts?.pending ?? 0,
                                        ],
                                        [
                                            "waiting",
                                            "Menunggu giliran",
                                            counts?.waiting ?? 0,
                                        ],
                                        [
                                            "approved",
                                            "Riwayat",
                                            counts?.approved ?? 0,
                                        ],
                                        [
                                            "rejected",
                                            "Ditolak",
                                            counts?.rejected ?? 0,
                                        ],
                                    ].map(([key, label, count]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => handleTabChange(key)}
                                            className={`whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-colors ${
                                                currentStatus === key
                                                    ? "border-brand-dark text-brand-dark"
                                                    : "border-transparent text-brand-primary/40 hover:text-brand-dark/70"
                                            }`}
                                        >
                                            {label}{" "}
                                            <span className="ml-1 text-xs">
                                                {count}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {items.length === 0 ? (
                            <div className="px-5 py-16 text-center">
                                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <Check className="w-5 h-5" />
                                </span>
                                <p className="mt-4 font-semibold">
                                    Tidak ada pengajuan ditemukan
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Pengajuan pada kategori ini akan tampil di
                                    sini.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3 p-5 sm:p-6">
                                {items.map((item) => (
                                    <ApprovalCard
                                        key={`${item.dataType}-${item.id}`}
                                        item={item}
                                        isDireksi={isDireksi}
                                        onSelect={handleSelect}
                                    />
                                ))}

                                {/* Server-Side Pagination Bar */}
                                {pagination.lastPage > 1 && (
                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                                        <span className="text-xs text-slate-500">
                                            Menampilkan {pagination.from} -{" "}
                                            {pagination.to} dari{" "}
                                            {pagination.total} data
                                        </span>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                disabled={
                                                    pagination.currentPage <= 1
                                                }
                                                onClick={() =>
                                                    handlePageChange(
                                                        pagination.currentPage -
                                                            1,
                                                    )
                                                }
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                                            >
                                                Sebelumnya
                                            </button>
                                            <span className="flex items-center px-2 text-xs text-slate-500 font-medium">
                                                Halaman {pagination.currentPage}{" "}
                                                dari {pagination.lastPage}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={
                                                    pagination.currentPage >=
                                                    pagination.lastPage
                                                }
                                                onClick={() =>
                                                    handlePageChange(
                                                        pagination.currentPage +
                                                            1,
                                                    )
                                                }
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                                            >
                                                Selanjutnya
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {popup === "export" && (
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
                                    Export
                                </p>
                                <h2 className="mt-1 text-xl font-bold capitalize text-slate-900">
                                    Export Data
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setPopup("");
                                    setEndDate("");
                                    setStartDate("");
                                }}
                                aria-label="Close modal"
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>
                        <div className="">
                            <div>
                                <label className="text-xs font-medium text-neutral-700">
                                    Tanggal Mulai
                                </label>
                                <div>
                                    <input
                                        required
                                        type="date"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                        onFocus={(event) => {
                                            try {
                                                event.currentTarget.showPicker?.();
                                            } catch (error) {
                                                console.warn(
                                                    "Date picker gagal dibuka",
                                                    error,
                                                );
                                            }
                                        }}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-neutral-700">
                                    Tanggal Akhir
                                </label>
                                <div>
                                    <input
                                        required
                                        type="date"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                        onFocus={(event) => {
                                            try {
                                                event.currentTarget.showPicker?.();
                                            } catch (error) {
                                                console.warn(
                                                    "Date picker gagal dibuka",
                                                    error,
                                                );
                                            }
                                        }}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                        {/* {canAction && ( */}
                        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => {
                                    setPopup("");
                                    setEndDate("");
                                    setStartDate("");
                                }}
                                className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submit}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Export
                            </button>
                        </div>
                        {/* )} */}
                    </div>
                </div>
            )}

            {/* Modals remain 100% compatible[cite: 1] */}
            <ModalShell
                isOpen={selected?.dataType === "leave"}
                onClose={() => setSelected(null)}
                category="Detail pengajuan"
                title={selected?.leave_request?.user_leave_request?.name}
                subtitle={`${selected?.leave_request?.user_leave_request?.position_name ?? "—"} · ${selected?.leave_request?.user_leave_request?.office ?? "—"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui cuti"
            >
                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-500">Jenis cuti</p>
                        <p className="mt-1 font-semibold capitalize">
                            {selected?.leave_request?.leave_type?.name ??
                                "Cuti"}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Durasi</p>
                        <p className="mt-1 font-semibold">
                            {selected?.leave_request?.total_days ?? "—"} hari
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Mulai cuti</p>
                        <p className="mt-1 font-semibold">
                            {formatDate(selected?.leave_request?.start_date)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Kembali bekerja
                        </p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.leave_request?.return_to_work_date,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Tanggal pengajuan
                        </p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.leave_request?.submitted_at ??
                                    selected?.created_at,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status Anda</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        Alasan cuti
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6">
                        {selected?.leave_request?.leave_details || "—"}
                    </p>
                </div>
            </ModalShell>

            <ModalShell
                isOpen={selected?.dataType === "rebalance"}
                onClose={() => setSelected(null)}
                category="Detail perubahan cuti"
                title={selected?.rebalance_request?.name ?? "Karyawan"}
                subtitle={`${selected?.rebalance_request?.position_name ?? "—"} · ${selected?.rebalance_request?.office ?? "—"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui perubahan"
            >
                <div className="grid gap-4 rounded-xl border border-rose-100 bg-rose-50/50 p-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-500">
                            Jenis pengajuan
                        </p>
                        <p className="mt-1 font-semibold capitalize">
                            {selected?.type === "Reset"
                                ? "Reset Cuti"
                                : (selected?.type ?? "Perubahan Cuti")}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Jabatan</p>
                        <p className="mt-1 font-semibold capitalize">
                            {selected?.hierarchy ?? "—"}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Saldo cuti menjadi
                        </p>
                        <p className="mt-1 font-semibold text-rose-700">
                            {selected?.amount ?? "—"} hari
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Target Perubahan
                        </p>
                        <p className="mt-1 font-semibold capitalize text-rose-700">
                            {selected?.adjustment_user === "all"
                                ? "Semua"
                                : selected?.adjustment_user_data?.name}
                        </p>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        Alasan perubahan
                    </p>
                    <div className="mt-2 rounded-xl bg-slate-50 p-4">
                        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                            {selected?.reason || "Tidak ada alasan"}
                        </p>
                    </div>
                </div>
            </ModalShell>

            <ModalShell
                isOpen={selected?.dataType === "hierarchy"}
                onClose={() => setSelected(null)}
                category="Detail Perubahan Hak Cuti Hirarki"
                title={
                    selected?.hierarchy?.hierarchy_name ??
                    selected?.hierarchy ??
                    "Hirarki"
                }
                subtitle={`Diajukan oleh: ${selected?.rebalance_request?.name ?? "Karyawan"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui perubahan"
            >
                <div className="grid gap-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-500">
                            Jabatan / Jenjang
                        </p>
                        <p className="mt-1 font-semibold capitalize">
                            {selected?.hierarchy?.hierarchy_name ??
                                selected?.hierarchy ??
                                "—"}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Hak Cuti Awal</p>
                        <p className="mt-1 font-semibold">
                            {selected?.amount_before ?? "—"} hari
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Hak Cuti Baru</p>
                        <p className="mt-1 font-semibold text-indigo-700">
                            {selected?.amount_after ?? selected?.amount ?? "—"}{" "}
                            hari
                        </p>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        Alasan perubahan
                    </p>
                    <div className="mt-2 rounded-xl bg-slate-50 p-4">
                        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                            {selected?.reason ||
                                "Tidak ada alasan yang dicantumkan."}
                        </p>
                    </div>
                </div>
            </ModalShell>

            <ModalShell
                isOpen={selected?.dataType === "permission"}
                onClose={() => setSelected(null)}
                category="Detail pengajuan izin / sakit"
                title={
                    selected?.permission_request?.user_permission_request?.name
                }
                subtitle={`${selected?.permission_request?.user_permission_request?.position_name ?? "—"} · ${selected?.permission_request?.user_permission_request?.office ?? "—"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui Izin"
            >
                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-500">Mulai</p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.permission_request
                                    ?.permission_date_from,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Sampai</p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.permission_request
                                    ?.permission_date_to,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Waktu</p>
                        <p className="mt-1 font-semibold">
                            {selected?.permission_request?.permission_time_from}{" "}
                            - {selected?.permission_request?.permission_time_to}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">Alasan</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6">
                        {selected?.permission_request?.purpose_of_permission ||
                            "—"}
                    </p>
                </div>
            </ModalShell>

            <ModalShell
                isOpen={selected?.dataType === "overtime"}
                onClose={() => setSelected(null)}
                category="Detail pengajuan lembur"
                title={
                    selected?.overtime_request?.overtime_employee?.name ??
                    "Karyawan"
                }
                subtitle={`${selected?.overtime_request?.overtime_employee?.position_name ?? "—"} · ${selected?.overtime_request?.overtime_employee?.office ?? "—"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui lembur"
            >
                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-500">Tanggal lembur</p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.overtime_request?.overtime_date,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Waktu lembur</p>
                        <p className="mt-1 font-semibold">
                            {selected?.overtime_request?.start_time} -{" "}
                            {selected?.overtime_request?.end_time}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Tanggal pengajuan
                        </p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.overtime_request?.created_at ??
                                    selected?.created_at,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        Deskripsi tugas
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6">
                        {selected?.overtime_request?.task_description || "—"}
                    </p>
                </div>
            </ModalShell>

            <ModalShell
                isOpen={selected?.dataType === "quizRequest"}
                onClose={() => setSelected(null)}
                category="Detail pengajuan partisipasi quiz"
                title={selected?.quiz_request_id?.username ?? "Karyawan"}
                subtitle={`Guest · ${selected?.quiz_request_id?.requestor_user?.position_name ?? "—"}`}
                canAction={isActionable}
                onApprove={() => handleAction("approve")}
                onReject={() => handleAction("reject")}
                approveLabel="Setujui partisipasi kuis"
            >
                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div className="col-span-2">
                        <p className="text-xs text-slate-500">Topik Kuis</p>
                        <p className="mt-1 font-semibold">
                            {selected?.quiz_request_id?.quiz_details?.title}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">
                            Tanggal pengajuan
                        </p>
                        <p className="mt-1 font-semibold">
                            {formatDate(
                                selected?.overtime_request?.created_at ??
                                    selected?.created_at,
                            )}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-1">
                            <Badge status={selected?.status} />
                        </div>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500">
                        Deskripsi kuis
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6">
                        {selected?.quiz_request_id?.quiz_details?.description ||
                            "—"}
                    </p>
                </div>
            </ModalShell>
        </AuthenticatedLayout>
    );
}
