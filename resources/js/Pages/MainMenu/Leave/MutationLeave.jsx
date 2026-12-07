import { useState, useMemo } from "react";
import { Head, router } from "@inertiajs/react";
import {
    ArrowUpRight,
    Edit3,
    RotateCcw,
    Search,
    SlidersHorizontal,
    UsersRound,
} from "lucide-react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import AvatarDisplay from "@/Components/reusable/Avatar";
import { toast } from "sonner";

const normalize = (value) =>
    String(value ?? "")
        .trim()
        .toLowerCase();

function formatDays(value) {
    if (value === null || value === undefined || value === "") return "—";
    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString("id-ID") : "—";
}

export default function MutasiSaldoCuti({
    employees = [],
    employeeHierarchy = [],
}) {
    const [search, setSearch] = useState("");
    const [selectedHierarchy, setSelectedHierarchy] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isAllEmployeeModalOpen, setIsAllEmployeeModalOpen] = useState(false);

    const [userAdjustmentLeave, setUserAdjustmentLeave] = useState(0);
    const [hierarchyAdjustmentLeave, setHierarchyAdjustmentLeave] = useState(0);
    const [resetHierarchyTarget, setResetHierarchyTarget] = useState(null);
    const [reasonOfChanges, setReasonOfChanges] = useState("");

    const rows = useMemo(
        () => (Array.isArray(employees) ? employees : (employees?.data ?? [])),
        [employees],
    );
    const query = normalize(search);

    // Optimized filtering and grouping
    const filteredEmployees = useMemo(() => {
        if (!query) return rows;
        return rows.filter((emp) =>
            [emp.name, emp.nik, emp.hierarchy, emp.division, emp.office].some(
                (val) => normalize(val).includes(query),
            ),
        );
    }, [rows, query]);

    const hierarchyGroups = useMemo(() => {
        const memberMap = new Map();

        filteredEmployees.forEach((emp) => {
            const key = normalize(emp.hierarchy);
            if (!memberMap.has(key)) memberMap.set(key, []);
            memberMap.get(key).push(emp);
        });

        return employeeHierarchy.map((hierarchy) => ({
            ...hierarchy,
            members: memberMap.get(normalize(hierarchy.hierarchy_name)) ?? [],
        }));
    }, [employeeHierarchy, filteredEmployees]);

    const totalDays = useMemo(() => {
        return rows.reduce((sum, emp) => {
            const balance = Number(emp.remaining_annual_leave);
            return sum + (Number.isFinite(balance) ? balance : 0);
        }, 0);
    }, [rows]);

    // Action Handlers
    const handleAdjustEmployeeLeave = (hierarchy) => {
        router.post(
            "ajukan-saldo-cuti",
            {
                type: "perubahan",
                amount: userAdjustmentLeave,
                reason: reasonOfChanges,
                hierarchy: selectedUser.hierarchy,
                adjustment_user: selectedUser,
            }, {
                onSuccess: () => {
                    setResetHierarchyTarget(null);
                    setReasonOfChanges("");
                    setSelectedUser(null)
                    toast.success("Berhasil ajukan reset cuti.");
                },
                onError: (errors) =>
                    toast.error(
                        errors.from ??
                            Object.values(errors)[0] ??
                            "Pengajuan gagal dikirim.",
                    ),
            },
        );
    };

    const handleResetLeaveHierarchy = (hierarchy) => {
        router.post(
            "ajukan-saldo-cuti",
            {
                type: "reset",
                amount: hierarchy.annual_leave_entitlement,
                reason: reasonOfChanges,
                hierarchy: hierarchy.hierarchy_name,
                adjustment_user: "all",
            },
            {
                onSuccess: () => {
                    setResetHierarchyTarget(null);
                    setReasonOfChanges("");
                    toast.success("Berhasil ajukan reset cuti.");
                },
                onError: (errors) =>
                    toast.error(
                        errors.from ??
                            Object.values(errors)[0] ??
                            "Pengajuan gagal dikirim.",
                    ),
            },
        );
    };

    const handleUpdateHierarchyLeave = () => {
        if (!selectedHierarchy) return;
        console.log('hi');
        router.put(
            `ajukan-ubah-jumlah-saldo-cuti/${selectedHierarchy.id}`,
            {
                type: "hierarchy-leave-adjustment",
                amount: hierarchyAdjustmentLeave,
                reason: reasonOfChanges,
                hierarchy: selectedHierarchy.hierarchy_name,
                // adjustment_user: "all",
            },
            {
                onSuccess: () => {
                    setSelectedHierarchy(null);
                    setReasonOfChanges("");
                    toast.success("Berhasil ajukan perubahan jumlah cuti.");
                },
                onError: (errors) =>
                    toast.error(
                        errors.from ??
                            Object.values(errors)[0] ??
                            "Pengajuan gagal dikirim.",
                    ),
            },
        );
    };

    const handleUpdateAllEmployeesLeave = () => {
        router.post(
            "ajukan-perubahan-saldo-cuti-semua-karyawan",
            { 
                amount: userAdjustmentLeave,
                reson: reasonOfChanges,
            },
            {
                onSuccess: () => {
                    setIsAllEmployeeModalOpen(false);
                    setUserAdjustmentLeave(0);
                    toast.success(
                        "Berhasil ajukan perubahan cuti semua karyawan.",
                    );
                },
                onError: (errors) =>
                    toast.error(
                        errors.from ??
                            Object.values(errors)[0] ??
                            "Pengajuan gagal dikirim.",
                    ),
            },
        );
    };

    const openHierarchyModal = (group) => {
        setSelectedHierarchy(group);
        setHierarchyAdjustmentLeave(group.annual_leave_entitlement ?? 0);
    };

    const openUserModal = (employee) => {
        setSelectedUser(employee);
        setUserAdjustmentLeave(Number(employee.remaining_annual_leave) || 0);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Mutasi Saldo Cuti" />
            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-7 py-8">
                    {/* Header */}
                    <header className="border-b border-neutral-300 pb-5 flex justify-between items-end">
                        <div>
                            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark">
                                <span className="h-2 w-2 rounded-full bg-brand-primary" />{" "}
                                Pengelolaan Cuti
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
                                Mutasi Saldo Cuti
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Pantau sisa cuti tahunan karyawan berdasarkan
                                jenjang jabatan.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setUserAdjustmentLeave(0);
                                setIsAllEmployeeModalOpen(true);
                            }}
                            className="bg-white p-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-brand-primary/10 hover:text-brand-primary"
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                        </button>
                    </header>

                    {/* Stats Overview */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="relative overflow-hidden rounded-2xl bg-brand-dark p-6 text-white shadow-sm">
                            <UsersRound className="absolute -right-3 -top-4 h-28 w-28 rotate-12 text-white/10" />
                            <p className="relative text-sm text-white/70">
                                Total karyawan
                            </p>
                            <p className="relative mt-3 text-4xl font-bold tracking-tight">
                                {rows.length}
                            </p>
                            <p className="relative mt-3 text-xs text-white/60">
                                Di seluruh jenjang jabatan
                            </p>
                        </div>
                        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-neutral-500">
                                Total sisa cuti tercatat
                            </p>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-4xl font-bold tracking-tight text-neutral-900">
                                    {formatDays(totalDays)}
                                </span>
                                <span className="text-sm font-medium text-neutral-500">
                                    hari
                                </span>
                            </div>
                            <p className="mt-3 text-xs text-neutral-400">
                                Akumulasi saldo pada data karyawan
                            </p>
                        </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <section className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-base font-bold text-neutral-900">
                                Daftar saldo karyawan
                            </h2>
                            <p className="mt-1 text-xs text-neutral-500">
                                {filteredEmployees.length} dari {rows.length}{" "}
                                karyawan ditampilkan
                            </p>
                        </div>
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari nama, NIK, jabatan..."
                                aria-label="Cari karyawan"
                                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10"
                            />
                        </div>
                    </section>

                    {/* Hierarchy Grid */}
                    <div className="grid items-start gap-5 xl:grid-cols-2">
                        {hierarchyGroups.map((group, index) => (
                            <section
                                key={group.id ?? index}
                                className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 py-5 sm:px-6">
                                    <div className="flex items-center gap-4">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-sm font-bold text-brand-primary">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <h3 className="text-base font-bold text-neutral-900">
                                            {group.hierarchy_name}
                                        </h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="whitespace-nowrap rounded-full flex items-center bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">
                                            Slot:{" "}
                                            {group.annual_leave_entitlement}{" "}
                                            cuti
                                        </span>
                                        <span className="whitespace-nowrap flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">
                                            {group.members.length} orang
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openHierarchyModal(group)
                                            }
                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-brand-primary/10 hover:text-brand-primary"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setResetHierarchyTarget(group)
                                            }
                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-brand-primary/10 hover:text-brand-primary"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                {group.members.length > 0 ? (
                                    <div className="overflow-x-auto max-h-96 overflow-auto">
                                        <table className="w-full min-w-[440px] text-left">
                                            <thead className="bg-neutral-50/80 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                                                <tr>
                                                    <th className="px-5 py-3 sm:px-6">
                                                        Karyawan
                                                    </th>
                                                    <th className="px-3 py-3 text-right">
                                                        Sisa cuti
                                                    </th>
                                                    <th className="px-5 py-3 text-right sm:px-6">
                                                        <span className="sr-only">
                                                            Aksi
                                                        </span>
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100 max-h-96 overflow-hidden">
                                                {group.members.map(
                                                    (employee) => (
                                                        <tr
                                                            key={employee.id}
                                                            className="transition hover:bg-neutral-50/70"
                                                        >
                                                            <td className="px-5 py-3.5 sm:px-6">
                                                                <div className="flex min-w-0 items-center gap-3">
                                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                                                                        <AvatarDisplay
                                                                            employeeName={
                                                                                employee.name
                                                                            }
                                                                        />
                                                                    </div> 
                                                                    <div className="min-w-0">
                                                                        <p className="truncate capitalize text-sm font-semibold text-neutral-900">
                                                                            {
                                                                                employee.name
                                                                            }
                                                                        </p>
                                                                        <p className="truncate text-xs text-neutral-500">
                                                                            {employee.hierarchy ||
                                                                                employee.division ||
                                                                                employee.office ||
                                                                                "Karyawan BPR Satya"}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="whitespace-nowrap px-3 py-3.5 text-right">
                                                                <span className="text-lg font-bold tabular-nums text-brand-primary">
                                                                    {formatDays(
                                                                        employee.remaining_annual_leave,
                                                                    )}
                                                                </span>
                                                                <span className="ml-1 text-xs text-neutral-400">
                                                                    hari
                                                                </span>
                                                            </td>
                                                            <td className="px-5 py-3.5 text-right sm:px-6">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openUserModal(
                                                                            employee,
                                                                        )
                                                                    }
                                                                    title={`Edit ${employee.name}`}
                                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-brand-primary/10 hover:text-brand-primary"
                                                                >
                                                                    <ArrowUpRight className="h-4 w-4" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="px-6 py-12 text-center">
                                        <UsersRound className="mx-auto h-8 w-8 text-neutral-300" />
                                        <p className="mt-3 text-sm font-semibold text-neutral-700">
                                            {search
                                                ? "Tidak ada hasil pencarian"
                                                : "Belum ada karyawan"}
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-400">
                                            {search
                                                ? `Tidak ada ${group.hierarchy_name.toLowerCase()} yang cocok.`
                                                : "Data karyawan akan tampil di sini."}
                                        </p>
                                    </div>
                                )}
                            </section>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modal: Single User Adjustment */}
            {selectedUser && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedUser(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="border-b border-slate-100 px-6 py-5 flex items-start justify-between gap-4">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-primary">
                                    Pengelolaan Cuti
                                </p>
                                <h2 className="text-xl capitalize font-bold text-slate-900">
                                    {selectedUser.name}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Atur jumlah sisa cuti untuk karyawan ini.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedUser(null)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-6 px-6 py-6">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Hak cuti saat ini
                                    </p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Saldo yang tercatat di sistem
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-3xl font-bold text-slate-900">
                                        {selectedUser.remaining_annual_leave}
                                    </span>
                                    <span className="ml-1 text-sm font-medium text-slate-500">
                                        hari
                                    </span>
                                </div>
                            </div>

                            <div>
                                <div className="mb-3">
                                    <p className="text-sm font-semibold text-slate-900">
                                        Atur jumlah cuti
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Gunakan tombol untuk menyesuaikan.
                                    </p>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setUserAdjustmentLeave((prev) =>
                                                Math.max(0, prev - 1),
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-xl font-medium text-slate-600 hover:bg-slate-200 active:scale-95"
                                    >
                                        −
                                    </button>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-slate-900">
                                            {userAdjustmentLeave}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            hari / tahun
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setUserAdjustmentLeave(
                                                (prev) => prev + 1,
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-primary text-xl font-medium text-white hover:opacity-90 active:scale-95"
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="mt-4">
                                    <p className="text-sm leading-6 text-slate-600">
                                        Alasan Perubahan Cuti
                                    </p>
                                    <textarea
                                        rows={4}
                                        value={reasonOfChanges}
                                        onChange={(e) =>
                                            setReasonOfChanges(e.target.value)
                                        }
                                        placeholder="Jelaskan keperluan pengajuan cuti..."
                                        className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10 resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setSelectedUser(null)}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleAdjustEmployeeLeave}
                                className="rounded-lg bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 active:scale-[0.98]"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Hierarchy Adjustment */}
            {selectedHierarchy && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedHierarchy(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="border-b border-slate-100 px-6 py-5 flex items-start justify-between gap-4">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-primary">
                                    Pengelolaan Cuti
                                </p>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {selectedHierarchy.hierarchy_name}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Atur jumlah hak cuti tahunan untuk hierarki
                                    ini.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedHierarchy(null)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-6 px-6 py-6">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Hak cuti tahunan
                                    </p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Jumlah hari yang diterima per tahun
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-3xl font-bold text-slate-900">
                                        {
                                            selectedHierarchy.annual_leave_entitlement
                                        }
                                    </span>
                                    <span className="ml-1 text-sm font-medium text-slate-500">
                                        hari
                                    </span>
                                </div>
                            </div>

                            <div>
                                <div className="mb-3">
                                    <p className="text-sm font-semibold text-slate-900">
                                        Atur jumlah cuti
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Gunakan tombol untuk menambah atau
                                        mengurangi.
                                    </p>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setHierarchyAdjustmentLeave(
                                                (prev) => Math.max(0, prev - 1),
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-xl font-medium text-slate-600 hover:bg-slate-200 active:scale-95"
                                    >
                                        −
                                    </button>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-slate-900">
                                            {hierarchyAdjustmentLeave}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            hari / tahun
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setHierarchyAdjustmentLeave(
                                                (prev) => prev + 1,
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-primary text-xl font-medium text-white hover:opacity-90 active:scale-95"
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="mt-4">
                                    <p className="text-sm leading-6 text-slate-600">
                                        Alasan Reset Cuti
                                    </p>
                                    <textarea
                                        rows={4}
                                        value={reasonOfChanges}
                                        onChange={(e) =>
                                            setReasonOfChanges(e.target.value)
                                        }
                                        placeholder="Jelaskan keperluan pengajuan cuti..."
                                        className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10 resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setSelectedHierarchy(null)}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleUpdateHierarchyLeave}
                                className="rounded-lg bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 active:scale-[0.98]"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Reset Leave */}
            {resetHierarchyTarget && (
                <div
                    onClick={() => setResetHierarchyTarget(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="px-6 pt-6 flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-dark text-xl text-white">
                                    <RotateCcw className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-widest text-brand-primary">
                                        Reset Cuti
                                    </p>
                                    <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                                        {resetHierarchyTarget.hierarchy_name}
                                    </h2>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setResetHierarchyTarget(null)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ×
                            </button>
                        </div>

                        <div className="px-6 py-6">
                            <p className="text-sm leading-6 text-slate-600">
                                Apakah Anda yakin ingin mereset hak cuti seluruh
                                karyawan dengan jabatan{" "}
                                <span className="font-semibold text-slate-900">
                                    {resetHierarchyTarget.hierarchy_name}
                                </span>
                                ?
                            </p>

                            <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-500">
                                        Hak cuti baru
                                    </p>
                                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                        Berlaku untuk seluruh karyawan
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl font-bold text-slate-900">
                                        {
                                            resetHierarchyTarget.annual_leave_entitlement
                                        }
                                    </span>
                                    <span className="ml-1 text-xs font-medium text-slate-500">
                                        hari
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4">
                                <p className="text-sm leading-6 text-slate-600">
                                    Alasan Reset Cuti
                                </p>
                                <textarea
                                    rows={4}
                                    value={reasonOfChanges}
                                    onChange={(e) =>
                                        setReasonOfChanges(e.target.value)
                                    }
                                    placeholder="Jelaskan keperluan pengajuan cuti..."
                                    className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10 resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setResetHierarchyTarget(null)}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    handleResetLeaveHierarchy(
                                        resetHierarchyTarget,
                                    )
                                }
                                className="rounded-lg bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 active:scale-[0.98]"
                            >
                                Ya, Ajukan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: All Employees Adjustment */}
            {isAllEmployeeModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={() => setIsAllEmployeeModalOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="border-b border-slate-100 px-6 py-5 flex items-start justify-between gap-4">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-primary">
                                    Pengelolaan Cuti
                                </p>
                                <h2 className="text-xl capitalize font-bold text-slate-900">
                                    Semua Karyawan
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Atur jumlah hak cuti tahunan untuk semua
                                    karyawan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsAllEmployeeModalOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-6 px-6 py-6">
                            <div>
                                <div className="mb-3">
                                    <p className="text-sm font-semibold text-slate-900">
                                        Atur jumlah cuti
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Gunakan tombol di bawah untuk menambah
                                        atau mengurangi.
                                    </p>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setUserAdjustmentLeave(
                                                (prev) => prev - 1,
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-xl font-medium text-slate-600 hover:bg-slate-200 active:scale-95"
                                    >
                                        −
                                    </button>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-slate-900">
                                            {userAdjustmentLeave}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            hari / tahun
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setUserAdjustmentLeave(
                                                (prev) => prev + 1,
                                            )
                                        }
                                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-primary text-xl font-medium text-white hover:opacity-90 active:scale-95"
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="mt-4">
                                    <p className="text-sm leading-6 text-slate-600">
                                        Alasan Penyesuaian Cuti
                                    </p>
                                    <textarea
                                        rows={4}
                                        value={reasonOfChanges}
                                        onChange={(e) =>
                                            setReasonOfChanges(e.target.value)
                                        }
                                        placeholder="Jelaskan keperluan pengajuan cuti..."
                                        className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10 resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setIsAllEmployeeModalOpen(false)}
                                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleUpdateAllEmployeesLeave}
                                className="rounded-lg bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 active:scale-[0.98]"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
