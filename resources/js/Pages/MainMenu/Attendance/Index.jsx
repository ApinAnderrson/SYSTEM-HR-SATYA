import AvatarDisplay from "@/Components/reusable/Avatar";
import { DropdownString } from "@/Components/reusable/Dropdown";
import MonthPicker from "@/Components/reusable/MonthPicker";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import {
    AlarmClock,
    CalendarCheck,
    CalendarDays,
    CalendarOff,
    Clock,
    FileDown,
    LogIn,
    LogOut,
    Search,
    Timer,
    UserCheck,
    UserX,
    Users,
    X,
} from "lucide-react";
import { useState } from "react";

/*
 * Props dari AttendanceController@index:
 * - attendances: paginator (data, links, from, to, total). Tiap item:
 *                { id, date, activity, schedule_start, schedule_end, check_in, check_out,
 *                  late_minutes, early_leave_minutes, effective_minutes, overtime_minutes,
 *                  status, note, user: { id, name, nik } }
 * - canViewAll: true untuk HR & admin (lihat semua karyawan), false = hanya data sendiri
 * - summary:    { hadir, terlambat, libur, alpha, late_minutes, overtime_minutes }
 * - filters:    { month: "2026-10", status, search }
 */

const statusMeta = {
    hadir: {
        label: "Hadir",
        style: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    },
    terlambat: {
        label: "Terlambat",
        style: "bg-amber-50 text-amber-700 ring-amber-600/20",
    },
    libur: {
        label: "Libur",
        style: "bg-sky-50 text-sky-700 ring-sky-600/20",
    },
    alpha: {
        label: "Alpha",
        style: "bg-rose-50 text-rose-700 ring-rose-600/20",
    },
};

const statusFilterMap = {
    "Semua status": "",
    Hadir: "hadir",
    Terlambat: "terlambat",
    Libur: "libur",
    Alpha: "alpha",
};

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

function getStatusMeta(status) {
    return (
        statusMeta[status] ?? {
            label: status || "-",
            style: "bg-neutral-100 text-neutral-600 ring-neutral-500/20",
        }
    );
}

// "2026-10-01" -> { day: "Kam", date: "01 Okt 2026" }
function formatDate(value) {
    if (!value) return { day: "", date: "-" };
    const d = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) return { day: "", date: String(value) };

    return {
        day: d.toLocaleDateString("id-ID", { weekday: "short" }),
        date: d.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
    };
}

// "07:50:00" -> "07:50"
function formatTime(value) {
    return value ? String(value).slice(0, 5) : null;
}

// 161 -> "2j 41m"
function formatMinutes(minutes) {
    const total = Number(minutes) || 0;
    if (total === 0) return null;
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 0) return `${m} Menit`;
    return m ? `${h} Jam ${m} Menit` : `${h} Jam`;
}

// "2026-10" -> "Oktober 2026"
function formatMonth(value) {
    if (!value) return "";
    const d = new Date(`${value}-01T00:00:00`);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

export default function AttendanceIndex({
    auth,
    attendances,
    canViewAll = false,
    summary = {},
    filters = {},
    attendanceEmployees
}) {
    const rows = attendances?.data ?? [];

    console.log(attendanceEmployees);

    const [month, setMonth] = useState(filters.month ?? "");
    const [status, setStatus] = useState(filters.status ?? "");
    const [search, setSearch] = useState(filters.search ?? "");
    const [selectedUser, setSelectedUser] = useState(null);

    const hasActiveFilter = filters.status || filters.search;

    function applyFilter(overrides = {}) {
        const params = { month, status, search, ...overrides };

        router.get(
            route("attendance.index"),
            {
                month: params.month || undefined,
                status: params.status || undefined,
                search: canViewAll ? params.search || undefined : undefined,
                selectedUser: selectedUser || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function handleFilter(e) {
        e.preventDefault();
        applyFilter();
    }

    function resetFilter() {
        setStatus("");
        setSearch("");
        applyFilter({ status: "", search: "" });
    }

    const selectedStatusLabel =
        Object.keys(statusFilterMap).find(
            (key) => statusFilterMap[key] === status,
        ) || "";

    const cards = [
        {
            label: "Hadir",
            value: summary.hadir ?? 0,
            icon: UserCheck,
            style: "bg-emerald-50 text-emerald-700",
        },
        {
            label: "Terlambat",
            value: summary.terlambat ?? 0,
            icon: AlarmClock,
            style: "bg-amber-50 text-amber-700",
            extra: formatMinutes(summary.late_minutes),
        },
        {
            label: "Alpha",
            value: summary.alpha ?? 0,
            icon: UserX,
            style: "bg-rose-50 text-rose-700",
        },
        {
            label: "Libur",
            value: summary.libur ?? 0,
            icon: CalendarOff,
            style: "bg-sky-50 text-sky-700",
        },
        {
            label: "Total Lembur",
            value: formatMinutes(summary.overtime_minutes) ?? "0m",
            icon: Timer,
            style: "bg-[#484D91]/10 text-[#282B64]",
        },
    ];

    const headers = [
        "Tanggal",
        ...(canViewAll ? ["Karyawan"] : []),
        "Jadwal",
        "Masuk",
        "Keluar",
        "Terlambat",
        "Lembur",
        "Status",
        "Catatan",
    ];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Absensi" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6">
                {/* HEADER */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                            <CalendarCheck className="h-4 w-4"/>
                            Kehadiran
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                            {canViewAll ? "Absensi Karyawan" : "Absensi Saya"}
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500">
                            {canViewAll
                                ? "Rekap kehadiran seluruh karyawan."
                                : "Riwayat kehadiran kamu."}{" "}
                            Periode{" "}
                            <span className="font-medium text-neutral-700">
                                {formatMonth(filters.month)}
                            </span>
                            .
                        </p>
                    </div>
                    <div className="flex flex-row gap-5">
                        <Link href={'/excel'} className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-600 shadow-sm">
                            <FileDown className="w-4 h-4" /> Import Data
                        </Link>
                        <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-600 shadow-sm">
                            {canViewAll ? (
                                <Users className="h-4 w-4 text-[#484D91]" />
                            ) : (
                                <CalendarDays className="h-4 w-4 text-[#484D91]" />
                            )}
                            <span>
                                Total{" "}
                                <strong className="text-neutral-900">
                                    {attendances?.total ?? rows.length}
                                </strong>{" "}
                                data
                            </span>
                        </div>
                    </div>
                </div>

                {/* SUMMARY */}
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {cards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.label}
                                className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
                            >
                                <div
                                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${card.style}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xl font-bold text-neutral-900">
                                        {card.value}
                                    </p>
                                    <p className="truncate text-xs text-neutral-500">
                                        {card.label}
                                        {card.extra && ` · ${card.extra}`}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                    {/* FILTER */}
                    <form
                        onSubmit={handleFilter}
                        className="flex flex-col gap-3 border-b border-neutral-200 p-4"
                    >
                        <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 lg:flex-row lg:items-center w-full">
                            {canViewAll && (
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3.5 top-8 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari nama atau NIK karyawan..."
                                        className={`${inputClass}`}
                                    />
                                </div>
                            )}

                            <MonthPicker
                                value={month}
                                onChange={(value) => {
                                    setMonth(value);
                                    applyFilter({ month: value });
                                }}
                                className={canViewAll ? "lg:w-52" : "flex-1"}
                            />

                            <div className="lg:w-44 ">
                                <DropdownString
                                    list={Object.keys(statusFilterMap)}
                                    data={selectedStatusLabel}
                                    setData={(selected) =>
                                        setStatus(statusFilterMap[selected] ?? "")
                                    }
                                    placeholder="Semua status"
                                />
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
                        <div className="flex gap-2">
                            <button onClick={()=>setSelectedUser(null)} className={`${selectedUser === null ? 'border-[#484D91] border-2 ring-[#484D91]/10 bg-[#484D91]/10' : 'border border-neutral-200 bg-white'} px-5 py-1 rounded-full text-sm`}>
                                All
                            </button>
                            {attendanceEmployees.map((e)=> (
                                <button onClick={()=>setSelectedUser(e.id)} className={`${selectedUser === e.id ? 'border-[#484D91] border-2 ring-[#484D91]/10 bg-[#484D91]/10' : 'border border-neutral-200 bg-white'} px-5 py-1 rounded-full text-sm`}>
                                    {e.name}
                                </button>
                            ))}
                        </div>
                    </form>

                    {/* TABLE */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-neutral-200">
                            <thead className="bg-neutral-50">
                                <tr>
                                    {headers.map((head) => (
                                        <th
                                            key={head}
                                            className="whitespace-nowrap px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500"
                                        >
                                            {head}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-neutral-100 bg-white">
                                {rows.map((row) => {
                                    const date = formatDate(row.date);
                                    const meta = getStatusMeta(row.status);
                                    const checkIn = formatTime(row.check_in);
                                    const checkOut = formatTime(row.check_out);
                                    const late = formatMinutes(row.late_minutes);
                                    const early = formatMinutes(row.early_leave_minutes);
                                    const overtime = formatMinutes(row.overtime_minutes);
                                    const schedule =
                                        row.schedule_start && row.schedule_end
                                            ? `${formatTime(row.schedule_start)} - ${formatTime(row.schedule_end)}`
                                            : "-";

                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition hover:bg-neutral-50/80"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="text-sm font-medium text-neutral-800">
                                                    {date.date}
                                                </p>
                                                <p className="text-xs capitalize text-neutral-400">
                                                    {date.day}
                                                </p>
                                            </td>

                                            {canViewAll && (
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {row.user ? (
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200">
                                                                <AvatarDisplay
                                                                    employeeName={
                                                                        row.user.name
                                                                    }
                                                                />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="max-w-44 truncate text-sm font-semibold capitalize text-neutral-900">
                                                                    {row.user.name}
                                                                </p>
                                                                <p className="text-xs text-neutral-500">
                                                                    {row.user.nik || "-"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm italic text-neutral-400">
                                                            -
                                                        </span>
                                                    )}
                                                </td>
                                            )}

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="font-mono text-xs text-neutral-600">
                                                    {schedule}
                                                </p>
                                                {row.activity && (
                                                    <p className="text-xs text-neutral-400">
                                                        {row.activity}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                {checkIn ? (
                                                    <span className="inline-flex items-center gap-1.5 font-mono text-sm text-neutral-800">
                                                        <LogIn className="h-3.5 w-3.5 text-emerald-600" />
                                                        {checkIn}
                                                    </span>
                                                ) : (
                                                    <span className="text-sm text-neutral-300">
                                                        —
                                                    </span>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                {checkOut ? (
                                                    <span className="inline-flex items-center gap-1.5 font-mono text-sm text-neutral-800">
                                                        <LogOut className="h-3.5 w-3.5 text-neutral-400" />
                                                        {checkOut}
                                                    </span>
                                                ) : (
                                                    <span className="text-sm text-neutral-300">
                                                        —
                                                    </span>
                                                )}
                                                {early && (
                                                    <p className="text-xs text-rose-600">
                                                        Pulang cepat {early}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                                                {late ? (
                                                    <span className="font-medium text-amber-700">
                                                        {late}
                                                    </span>
                                                ) : (
                                                    <span className="text-neutral-300">—</span>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                                                {overtime ? (
                                                    <span className="inline-flex items-center gap-1.5 text-neutral-700">
                                                        <Clock className="h-3.5 w-3.5 text-[#484D91]" />
                                                        {overtime}
                                                    </span>
                                                ) : (
                                                    <span className="text-neutral-300">—</span>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${meta.style}`}
                                                >
                                                    {meta.label}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <p
                                                    className="line-clamp-2 max-w-xs text-sm text-neutral-500"
                                                    title={row.note || ""}
                                                >
                                                    {row.note || "-"}
                                                </p>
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
                                        <CalendarDays className="h-6 w-6" />
                                    </div>
                                    <h2 className="mt-4 font-semibold text-neutral-800">
                                        Belum ada data absensi
                                    </h2>
                                    <p className="mt-1 text-sm text-neutral-500">
                                        Coba pilih bulan lain
                                        {canViewAll
                                            ? ", ubah kata pencarian,"
                                            : ""}{" "}
                                        atau ubah filter status.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* PAGINATION */}
                    {attendances?.links?.length > 3 && (
                        <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-neutral-500">
                                Menampilkan {attendances.from ?? 0}–
                                {attendances.to ?? 0} dari{" "}
                                {attendances.total ?? 0} data
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {attendances.links.map((link, index) => (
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
        </AuthenticatedLayout>
    );
}
