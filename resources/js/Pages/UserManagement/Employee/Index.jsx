import AvatarDisplay from "@/Components/reusable/Avatar";
import { Dropdown, DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    Building2,
    Edit3,
    Notebook,
    Plus,
    Printer,
    RotateCcw,
    Search,
    Trash2,
    UsersRound,
    X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const statusStyle = {
    active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    inactive: "bg-neutral-100 text-neutral-600 ring-neutral-500/20",
};

function normalizeStatus(employee) {
    const active = employee.is_active;
    return active === true || active === 1 || active === "1"
        ? "active"
        : "inactive";
}

export default function EmployeeIndex({ auth, employees, officeList, filters = {} }) {
    const rows = employees?.data ?? employees ?? [];

    const [popup, setPopup] = useState("");
    const [search, setSearch] = useState(filters.search ?? "");
    const [status, setStatus] = useState(filters.status ?? "");
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [activeTab, setActiveTab] = useState("account"); // 'account', 'personal', or 'work'
    const [selectedEditId, setSelectedEditId] = useState("");
    const [processingNominative, setProcessingNominative] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedCareerLog, setSelectedCareerLog] = useState(null);

    // State khusus manajemen Career Log (create | list) & ID yang sedang diedit
    const [careerMode, setCareerMode] = useState("create");
    const [editingCareerId, setEditingCareerId] = useState(null);

    // Sinkronkan selectedUser dengan rows terbaru agar list otomatis ter-refresh setelah edit/delete
    const activeEmployee =
        rows.find((emp) => emp.id === selectedUser?.id) ?? selectedUser;

    function handleNext(e) {
        e.preventDefault();
        if (activeTab === "account") setActiveTab("personal");
        else if (activeTab === "personal") setActiveTab("work");
    }

    function handlePrev(e) {
        e.preventDefault();
        if (activeTab === "work") setActiveTab("personal");
        else if (activeTab === "personal") setActiveTab("account");
    }

    // Form setup for employee
    const { data, setData, post, processing, errors, reset } = useForm({
        nik: "",
        is_active: "1",
        name: "",
        religion: "",
        gender: "",
        office: "",
        hierarchy: "",
        position_name: "",
        division: "",
        address: "",
        birth_date: "",
        date_of_entry: "",
        remaining_annual_leave: 0,
        blockleave_status: "",
        password: "",
        signature_link: "",
        num_tlp: "",
    });

    const careerForm = useForm({
        user_id: "",
        category: "mutation", // 'mutation' | 'delegation' | 'committee'
        title: "",
        from_division: "",
        from_position: "",
        to_division: "",
        to_position: "",
        role: "",
        reference_number: "",
        start_date: "",
        end_date: "",
        notes: "",
    });

    function resetCareerForm(employee = activeEmployee) {
        setEditingCareerId(null);
        careerForm.setData({
            user_id: employee?.id || "",
            category: "mutation",
            title: "",
            from_division: employee?.division || "",
            from_position: employee?.position_name || "",
            to_division: "",
            to_position: "",
            role: "",
            reference_number: "",
            start_date: "",
            end_date: "",
            notes: "",
        });
    }

    function handleStartEditCareerLog(log) {
        setEditingCareerId(log.id);
        careerForm.setData({
            user_id: log.user_id,
            category: log.category || "mutation",
            title: log.title || "",
            from_division: log.from_division || "",
            from_position: log.from_position || "",
            to_division: log.to_division || "",
            to_position: log.to_position || "",
            role: log.role || "",
            reference_number: log.reference_number || "",
            start_date: log.start_date
                ? String(log.start_date).slice(0, 10)
                : "",
            end_date: log.end_date ? String(log.end_date).slice(0, 10) : "",
            notes: log.notes || "",
        });
        setCareerMode("create");
    }

    function handleSaveCareerLog(e) {
        e.preventDefault();

        if (editingCareerId) {
            careerForm.put(route("careerlog.update", editingCareerId), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success("Riwayat karyawan berhasil diperbarui.");
                    resetCareerForm();
                    setCareerMode("list");
                },
                onError: () => {
                    toast.error(
                        "Gagal memperbarui riwayat. Periksa kembali inputan.",
                    );
                },
            });
            return;
        }

        careerForm.post(route("careerlog.store"), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Riwayat karyawan berhasil ditambahkan.");
                resetCareerForm();
                setCareerMode("list");
            },
            onError: () => {
                toast.error(
                    "Gagal menyimpan riwayat. Periksa kembali inputan.",
                );
            },
        });
    }

    function handleDeleteCareerLog(logId) {
        // if (!confirm("Hapus catatan riwayat karir ini?")) return;
    
        router.delete(route("careerlog.destroy", logId), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Riwayat karir berhasil dihapus.");
                setPopup("");
                setSelectedCareerLog(null);
                if (editingCareerId === logId) {
                    resetCareerForm();
                }
            },
            onError: () => {
                toast.error("Gagal menghapus riwayat karir.");
            },
        });
    }

    function handleFilter(event) {
        event.preventDefault();

        router.get(
            "/karyawan",
            {
                search: search || undefined,
                status: status || undefined,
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
        setStatus("");
        router.get("/karyawan", {}, { replace: true });
    }

    function deleteEmployee() {
        if (!employeeToDelete) return;

        setDeleting(true);
        // route("careerlog.destroy", logId)
        // `/karyawan/${employeeToDelete.id}`

        router.delete(route("karyawan.destroy", employeeToDelete.id), {
            preserveScroll: true,
            onSuccess: () => setEmployeeToDelete(null),
            onFinish: () => setDeleting(false),
        });
    }

    function handleCreateEmployee(e) {
        e.preventDefault();

        post("/karyawan", {
            preserveScroll: true,
            onSuccess: () => {
                closePopup();
            },
        });
    }

    function update(e) {
        e.preventDefault();

        router.put(route("karyawan.update", { id: selectedEditId }), data, {
            onSuccess: () => {
                setPopup("");
                setSelectedEditId(null);
                toast.success("Berhasil update data karyawan.");
            },
        });
    }

    function handleResetNominative(e) {
        e.preventDefault();
        if (processingNominative) return;

        router.post(
            route("nominative.trigger"),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessingNominative(true),
                onSuccess: () => {
                    toast.success("Berhasil kirim reset nominatif.");
                    closePopup();
                },
                onError: (errors) => {
                    toast.error("Terjadi kesalahan. Hubungi bagian IT segera.");
                    console.error("Gagal memicu pengkinian:", errors);
                },
                onFinish: () => setProcessingNominative(false),
            },
        );
    }

    function closePopup() {
        setPopup("");
        setActiveTab("account");
        setEditingCareerId(null);
        setCareerMode("create");
        reset();
    }

    const safeOpenWindow = (url) => {
        if (typeof url !== "string" || !url) return;
        const win = window.open(url, "_blank", "noopener,noreferrer");
        if (win) win.opener = null;
    };

    const statusMap = {
        "Semua status": "",
        Aktif: "active",
        "Tidak aktif": "inactive",
    };

    const selectedLabel =
        Object.keys(statusMap).find((key) => statusMap[key] === status) || "";

    return (
        <>
            <AuthenticatedLayout user={auth.user}>
                <Head title="Data Karyawan" />

                <div className="mx-auto max-w-7xl p-4 sm:p-6">
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                                <UsersRound className="h-4 w-4" />
                                Manajemen Karyawan
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                                Data Karyawan
                            </h1>
                            <p className="mt-1 text-sm text-neutral-500">
                                Kelola data, status, dan informasi karyawan.
                            </p>
                        </div>

                        <div className="flex gap-5">
                            <button
                                onClick={() => setPopup("newUser")}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255]"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah Karyawan
                            </button>
                            <button
                                onClick={() => setPopup("nominative")}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255]"
                            >
                                <RotateCcw className="h-4 w-4" />
                                Pembaruan Nominatif
                            </button>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <form
                            onSubmit={handleFilter}
                            className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row sm:items-center"
                        >
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Cari nama atau NIK..."
                                    className="h-11 w-full rounded-xl border-neutral-300 pl-10 pr-4 text-sm placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-[#484D91]"
                                />
                            </div>

                            <div className="sm:w-44">
                                <DropdownString
                                    list={[
                                        "Semua status",
                                        "Aktif",
                                        "Tidak aktif",
                                    ]}
                                    data={selectedLabel}
                                    setData={(selected) =>
                                        setStatus(statusMap[selected] ?? "")
                                    }
                                    placeholder="Semua status"
                                />
                            </div>

                            <button
                                type="submit"
                                className="h-11 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:bg-neutral-700"
                            >
                                Terapkan
                            </button>

                            {(filters.search || filters.status) && (
                                <button
                                    type="button"
                                    onClick={resetFilter}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
                                >
                                    <X className="h-4 w-4" />
                                    Reset
                                </button>
                            )}
                        </form>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-neutral-200">
                                <thead className="bg-neutral-50">
                                    <tr>
                                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            Karyawan
                                        </th>
                                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            NIK
                                        </th>
                                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            Kantor
                                        </th>
                                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            Jabatan
                                        </th>
                                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            Status
                                        </th>
                                        <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-neutral-100 bg-white">
                                    {rows.map((employee) => {
                                        const currentStatus =
                                            normalizeStatus(employee);
                                        const isCurrentUser =
                                            employee.id === auth.user.id;

                                        return (
                                            <tr
                                                key={employee.id}
                                                className="transition hover:bg-neutral-50/80"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200">
                                                            <AvatarDisplay
                                                                employeeName={
                                                                    employee.name
                                                                }
                                                            />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="max-w-56 truncate text-sm font-semibold capitalize text-neutral-900">
                                                                {employee.name}
                                                            </p>
                                                            <p className="max-w-56 truncate text-xs text-neutral-500">
                                                                {employee.division ||
                                                                    "Karyawan BPR Satya"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-neutral-700">
                                                    {employee.nik}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                                                        <Building2 className="h-4 w-4 text-neutral-400" />
                                                        {employee.office || "-"}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-600">
                                                    {employee.position_name ||
                                                        "-"}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle[currentStatus]}`}
                                                    >
                                                        {currentStatus ==
                                                        "active"
                                                            ? "Aktif"
                                                            : "Tidak aktif"}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedUser(
                                                                    employee,
                                                                );
                                                                setCareerMode(
                                                                    "create",
                                                                );
                                                                resetCareerForm(
                                                                    employee,
                                                                );
                                                                setPopup(
                                                                    "careerLog",
                                                                );
                                                            }}
                                                            title="Riwayat Karir"
                                                            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:border-[#484D91]/30 hover:bg-[#484D91]/5 hover:text-[#484D91] disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <Notebook className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                safeOpenWindow(
                                                                    route(
                                                                        "nominative.pdf",
                                                                        encodeURIComponent(
                                                                            employee.id,
                                                                        ),
                                                                    ),
                                                                );
                                                            }}
                                                            disabled={
                                                                !employee.update_nominative
                                                            }
                                                            title="Cetak Nominatif"
                                                            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:border-[#484D91]/30 hover:bg-[#484D91]/5 hover:text-[#484D91] disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <Printer className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setData({
                                                                    nik: employee.nik,
                                                                    is_active:
                                                                        employee.is_active,
                                                                    name: employee.name,
                                                                    religion:
                                                                        employee.religion,
                                                                    gender: employee.gender,
                                                                    office: employee.office,
                                                                    hierarchy:
                                                                        employee.hierarchy,
                                                                    position_name:
                                                                        employee.position_name,
                                                                    division:
                                                                        employee.division,
                                                                    address:
                                                                        employee.address,
                                                                    birth_date:
                                                                        employee.birth_date,
                                                                    date_of_entry:
                                                                        employee.date_of_entry,
                                                                    remaining_annual_leave:
                                                                        employee.remaining_annual_leave,
                                                                    blockleave_status:
                                                                        employee.blockleave_status,
                                                                    password:
                                                                        employee.password,
                                                                    signature_link:
                                                                        employee.signature_link,
                                                                    num_tlp:
                                                                        employee.num_tlp,
                                                                });
                                                                setPopup(
                                                                    "editUser",
                                                                );
                                                                setSelectedEditId(
                                                                    employee.id,
                                                                );
                                                            }}
                                                            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:border-[#484D91]/30 hover:bg-[#484D91]/5 hover:text-[#484D91]"
                                                            aria-label={`Edit ${employee.name}`}
                                                            title="Edit karyawan"
                                                        >
                                                            <Edit3 className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEmployeeToDelete(
                                                                    employee,
                                                                )
                                                            }
                                                            disabled={
                                                                isCurrentUser
                                                            }
                                                            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                                                            aria-label={`Hapus ${employee.name}`}
                                                            title={
                                                                isCurrentUser
                                                                    ? "Akun yang sedang digunakan tidak dapat dihapus"
                                                                    : "Hapus karyawan"
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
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
                                            <UsersRound className="h-6 w-6" />
                                        </div>
                                        <h2 className="mt-4 font-semibold text-neutral-800">
                                            Karyawan tidak ditemukan
                                        </h2>
                                        <p className="mt-1 text-sm text-neutral-500">
                                            Coba ubah kata pencarian atau filter
                                            status.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {employees?.links?.length > 3 && (
                            <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-neutral-500">
                                    Menampilkan {employees.from ?? 0}–
                                    {employees.to ?? 0} dari{" "}
                                    {employees.total ?? 0} karyawan
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {employees.links.map((link, index) => (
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

                {/* NEW USER POPUP - TABBED VERSION */}
                {popup == "newUser" && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                        onClick={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !processing
                            )
                                closePopup();
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                        >
                            <div className="flex items-start justify-between gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Tambah Karyawan
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Lengkapi data karyawan berdasarkan
                                        kategori di bawah.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closePopup}
                                    className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                                >
                                    ×
                                </button>
                            </div>

                            {/* TABS NAVIGATION */}
                            <div className="flex gap-6 border-b border-neutral-200 mb-6">
                                {["account", "personal", "work"].map(
                                    (tab, idx) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveTab(tab)}
                                            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                                                activeTab === tab
                                                    ? "border-[#484D91] text-[#484D91]"
                                                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                                            }`}
                                        >
                                            {idx === 0
                                                ? "1. Akun & Login"
                                                : idx === 1
                                                  ? "2. Data Diri"
                                                  : "3. Pekerjaan"}
                                        </button>
                                    ),
                                )}
                            </div>

                            <form
                                onSubmit={handleCreateEmployee}
                                className="flex flex-col gap-5 pl-2 max-h-[50vh] h-fit overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                            >
                                {/* TAB 1: ACCOUNT & LOGIN */}
                                {activeTab === "account" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div className="sm:col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Nama Lengkap{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        "name",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Nama lengkap karyawan"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                NIK{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={data.nik}
                                                onChange={(e) =>
                                                    setData(
                                                        "nik",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Nomor Induk Karyawan"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Password{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="password"
                                                required
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Password login"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                No. Telepon
                                            </label>
                                            <input
                                                type="tel"
                                                value={data.num_tlp}
                                                onChange={(e) =>
                                                    setData(
                                                        "num_tlp",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="0812..."
                                            />
                                        </div>

                                        <div>
                                            <Dropdown
                                                label="Status Akun"
                                                list={[
                                                    { id: 1, name: "Aktif" },
                                                    {
                                                        id: 2,
                                                        name: "Tidak Aktif",
                                                    },
                                                ]}
                                                data={data.is_active}
                                                setData={(value) =>
                                                    setData("is_active", value)
                                                }
                                                errors={errors.is_active}
                                                placeholder="Pilih Status Akun"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* TAB 2: PERSONAL INFO */}
                                {activeTab === "personal" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div>
                                            <DropdownString
                                                label="Jenis Kelamin"
                                                list={[
                                                    "Perempuan",
                                                    "Laki-laki",
                                                ]}
                                                data={data.gender}
                                                setData={(value) =>
                                                    setData("gender", value)
                                                }
                                                errors={errors.gender}
                                                placeholder="Pilih Gender"
                                            />
                                        </div>

                                        <div>
                                            <DropdownString
                                                label="Status Agama"
                                                list={[
                                                    "Islam",
                                                    "Kristen",
                                                    "Katolik",
                                                    "Hindu",
                                                    "Buddha",
                                                    "Konghucu",
                                                ]}
                                                data={data.religion}
                                                setData={(value) =>
                                                    setData("religion", value)
                                                }
                                                errors={errors.religion}
                                                placeholder="Pilih Agama"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Tanggal Lahir
                                            </label>
                                            <input
                                                type="date"
                                                value={data.birth_date}
                                                onChange={(e) =>
                                                    setData(
                                                        "birth_date",
                                                        e.target.value,
                                                    )
                                                }
                                                onFocus={(event) => {
                                                    try {
                                                        event.currentTarget.showPicker?.();
                                                    } catch (error) {
                                                        console.warn(
                                                            "Date picker gagal dibuka:",
                                                            error,
                                                        );
                                                    }
                                                }}
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Alamat Lengkap
                                            </label>
                                            <textarea
                                                value={data.address}
                                                onChange={(e) =>
                                                    setData(
                                                        "address",
                                                        e.target.value,
                                                    )
                                                }
                                                rows="2"
                                                className="w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Alamat domisili saat ini"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* TAB 3: EMPLOYMENT & LEAVE */}
                                {activeTab === "work" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Tanggal Masuk
                                            </label>
                                            <input
                                                type="date"
                                                value={data.date_of_entry}
                                                onChange={(e) =>
                                                    setData(
                                                        "date_of_entry",
                                                        e.target.value,
                                                    )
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
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div>
                                            <DropdownString
                                                    label={"Kantor"}
                                                    list={officeList}
                                                    data={data.office}
                                                    setData={(value) =>
                                                        setData("office", value)
                                                    }
                                                    errors={errors.office}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Kantor"
                                                />
                                        </div>

                                        <div>
                                            <DropdownString
                                                label="Hirarki"
                                                list={[
                                                    "Guest",
                                                    "Staff",
                                                    "Kepala Bagian",
                                                    "Manager",
                                                    "Direksi",
                                                ]}
                                                data={data.hierarchy}
                                                setData={(value) =>
                                                    setData("hierarchy", value)
                                                }
                                                errors={errors.hierarchy}
                                                placeholder="Pilih Hirarki"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Divisi
                                            </label>
                                            <input
                                                type="text"
                                                value={data.division}
                                                onChange={(e) =>
                                                    setData(
                                                        "division",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="IT, HRD, Finance"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Nama Posisi
                                            </label>
                                            <input
                                                type="text"
                                                value={data.position_name}
                                                onChange={(e) =>
                                                    setData(
                                                        "position_name",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Staff, Manager"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Sisa Cuti Tahunan
                                            </label>
                                            <input
                                                type="number"
                                                value={
                                                    data.remaining_annual_leave
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "remaining_annual_leave",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                min="0"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Status Block Leave
                                            </label>
                                            <input
                                                type="text"
                                                value={data.blockleave_status}
                                                onChange={(e) =>
                                                    setData(
                                                        "blockleave_status",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Link Tanda Tangan
                                            </label>
                                            <input
                                                type="url"
                                                value={data.signature_link}
                                                onChange={(e) =>
                                                    setData(
                                                        "signature_link",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="https://..."
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* ACTION BUTTONS */}
                                <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={closePopup}
                                        className="h-11 rounded-xl px-5 text-sm font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                                    >
                                        Batal
                                    </button>

                                    <div className="flex gap-3">
                                        {activeTab !== "account" && (
                                            <button
                                                type="button"
                                                onClick={handlePrev}
                                                className="h-11 rounded-xl border border-neutral-200 px-5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
                                            >
                                                Kembali
                                            </button>
                                        )}

                                        {activeTab !== "work" && (
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="h-11 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white transition hover:bg-neutral-800"
                                            >
                                                Lanjut
                                            </button>
                                        )}

                                        {activeTab === "work" && (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-8 text-sm font-semibold text-white shadow-md transition hover:bg-[#1f2255] disabled:cursor-wait disabled:opacity-60"
                                            >
                                                {processing
                                                    ? "Menyimpan..."
                                                    : "Simpan Data"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* CAREER LOG POPUP: TAMBAH BARU & KELOLA (EDIT / DELETE) */}
                {popup === "careerLog" && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                        onClick={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !careerForm.processing
                            ) {
                                closePopup();
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                        >
                            {/* HEADER + SEGMENTED MODE SWITCH */}
                            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {editingCareerId
                                            ? "Edit Riwayat Karyawan"
                                            : "Riwayat Karyawan"}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {activeEmployee?.name} •{" "}
                                        {activeEmployee?.position_name ||
                                            "Karyawan"}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="inline-flex rounded-xl bg-neutral-100 p-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                resetCareerForm();
                                                setCareerMode("create");
                                            }}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                                careerMode === "create"
                                                    ? "bg-white text-[#282B64] shadow-sm"
                                                    : "text-neutral-500 hover:text-neutral-800"
                                            }`}
                                        >
                                            + Tambah Baru
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCareerMode("list")
                                            }
                                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                                careerMode === "list"
                                                    ? "bg-white text-[#282B64] shadow-sm"
                                                    : "text-neutral-500 hover:text-neutral-800"
                                            }`}
                                        >
                                            Kelola (
                                            {
                                                (
                                                    activeEmployee?.career_logs ??
                                                    []
                                                ).length
                                            }
                                            )
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={closePopup}
                                        className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        ×
                                    </button>
                                </div>
                            </div>

                            {/* MODE 1: DAFTAR RIWAYAT (EDIT & DELETE) */}
                            {careerMode === "list" && (
                                <div className="max-h-[58vh] space-y-3 overflow-y-auto pr-1">
                                    {(activeEmployee?.career_logs ?? [])
                                        .length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-8 text-center">
                                            <p className="text-sm font-medium text-neutral-500">
                                                Belum ada catatan riwayat untuk
                                                karyawan ini.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCareerMode("create")
                                                }
                                                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#282B64] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f2255]"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                                Tambah Riwayat Pertama
                                            </button>
                                        </div>
                                    ) : (
                                        (
                                            activeEmployee?.career_logs ?? []
                                        ).map((log) => {
                                            const catLabel =
                                                log.category === "mutation"
                                                    ? "Mutasi"
                                                    : log.category ===
                                                        "delegation"
                                                      ? "Delegasi"
                                                      : "Kepanitiaan";
                                            const catBadge =
                                                log.category === "mutation"
                                                    ? "bg-sky-50 text-sky-700"
                                                    : log.category ===
                                                        "delegation"
                                                      ? "bg-amber-50 text-amber-700"
                                                      : "bg-[#484D91]/10 text-[#282B64]";

                                            return (
                                                <div
                                                    key={log.id}
                                                    className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:bg-white"
                                                >
                                                    <div className="min-w-0 space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${catBadge}`}
                                                            >
                                                                {catLabel}
                                                            </span>
                                                            <p className="truncate text-sm font-semibold text-neutral-900">
                                                                {log.title}
                                                            </p>
                                                        </div>

                                                        <p className="text-xs text-neutral-600">
                                                            {log.category ===
                                                            "mutation"
                                                                ? `${log.from_position || "-"} (${log.from_division || "-"}) → ${log.to_position || "-"} (${log.to_division || "-"})`
                                                                : log.role ||
                                                                  log.to_position ||
                                                                  "—"}
                                                        </p>

                                                        <p className="text-[11px] text-neutral-400">
                                                            {log.start_date?.slice(
                                                                0,
                                                                10,
                                                            )}
                                                            {log.end_date
                                                                ? ` s/d ${log.end_date.slice(0, 10)}`
                                                                : ""}
                                                            {log.reference_number
                                                                ? ` • No: ${log.reference_number}`
                                                                : ""}
                                                        </p>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleStartEditCareerLog(
                                                                    log,
                                                                )
                                                            }
                                                            title="Edit riwayat"
                                                            className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-[#484D91]/40 hover:text-[#484D91]"
                                                        >
                                                            <Edit3 className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            key={log.id}
                                                            type="button"
                                                            onClick={() =>{
                                                                setPopup('deleteCareerlog')
                                                                setSelectedCareerLog(log)
                                                            }}
                                                            title="Hapus riwayat"
                                                            className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}

                                    <div className="mt-6 flex justify-end border-t border-neutral-100 pt-4">
                                        <button
                                            type="button"
                                            onClick={closePopup}
                                            className="h-10 rounded-xl bg-neutral-100 px-5 text-sm font-semibold text-neutral-700 hover:bg-neutral-200"
                                        >
                                            Tutup
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* MODE 2: FORM TAMBAH / EDIT */}
                            {careerMode === "create" && (
                                <>
                                    {/* TABS NAVIGATION (KATEGORI RIWAYAT) */}
                                    <div className="mb-6 flex gap-6 overflow-x-auto border-b border-neutral-200">
                                        {[
                                            {
                                                key: "mutation",
                                                label: "1. Mutasi / Pindah Divisi",
                                            },
                                            {
                                                key: "delegation",
                                                label: "2. Delegasi Tugas",
                                            },
                                            {
                                                key: "committee",
                                                label: "3. Kepanitiaan Acara",
                                            },
                                        ].map((tab) => (
                                            <button
                                                key={tab.key}
                                                type="button"
                                                onClick={() =>
                                                    careerForm.setData(
                                                        "category",
                                                        tab.key,
                                                    )
                                                }
                                                className={`shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                                                    careerForm.data.category ===
                                                    tab.key
                                                        ? "border-[#484D91] text-[#484D91]"
                                                        : "border-transparent text-neutral-400 hover:text-neutral-700"
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* FORM BODY */}
                                    <form
                                        onSubmit={handleSaveCareerLog}
                                        className="flex h-fit max-h-[55vh] flex-col gap-5 overflow-y-auto pl-2 pr-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                    >
                                        {/* TAB 1: MUTASI / PINDAH DIVISI */}
                                        {careerForm.data.category ===
                                            "mutation" && (
                                            <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Judul Mutasi{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .title
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "title",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Mutasi Divisi Operasional ke IT"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Nomor SK
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .reference_number
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "reference_number",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: SK/HRD/2026/042"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Divisi Sebelumnya
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .from_division
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "from_division",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Operasional"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Jabatan Sebelumnya
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .from_position
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "from_position",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Staff Operasional"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Divisi Baru{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .to_division
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "to_division",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: IT"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Jabatan Baru{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .to_position
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "to_position",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: IT Staff"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Efektif Mulai{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="date"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .start_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "start_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Selesai
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={
                                                            careerForm.data
                                                                .end_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "end_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Catatan Tambahan
                                                    </label>
                                                    <textarea
                                                        rows="2"
                                                        value={
                                                            careerForm.data
                                                                .notes
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "notes",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Keterangan tambahan mengenai mutasi"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* TAB 2: DELEGASI TUGAS */}
                                        {careerForm.data.category ===
                                            "delegation" && (
                                            <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Judul Delegasi /
                                                        Penugasan Pengganti{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .title
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "title",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Pjs. Kepala Bagian Kredit (Pengganti Cuti Budi)"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Peran / Status Pengganti{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data.role
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "role",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Pelaksana Tugas Sementara (Pjs)"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Nomor Surat Tugas /
                                                        Referensi Cuti
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .reference_number
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "reference_number",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: ST/HRD/2026/018 atau LEAVE-45"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Divisi yang Digantikan
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .to_division ??
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "to_division",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Kredit / Operasional"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Jabatan yang Digantikan
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .to_position ??
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "to_position",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Kepala Bagian Kredit"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Mulai
                                                        Penggantian{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="date"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .start_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "start_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Selesai
                                                        Penggantian{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="date"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .end_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "end_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Catatan & Cakupan
                                                        Wewenang
                                                    </label>
                                                    <textarea
                                                        rows="2"
                                                        value={
                                                            careerForm.data
                                                                .notes
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "notes",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Menggantikan tugas operasional dan wewenang approval selama cuti tahunan."
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* TAB 3: KEPANITIAAN ACARA */}
                                        {careerForm.data.category ===
                                            "committee" && (
                                            <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Nama Acara / Kegiatan{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .title
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "title",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: HUT Perusahaan ke-15 / Family Gathering"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Peran / Jabatan
                                                        Kepanitiaan{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={
                                                            careerForm.data.role
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "role",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: Ketua Panitia, Sekretaris"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Nomor Surat Tugas
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={
                                                            careerForm.data
                                                                .reference_number
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "reference_number",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Contoh: ST/HRD/2026/018"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Mulai{" "}
                                                        <span className="text-rose-500">
                                                            *
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="date"
                                                        required
                                                        value={
                                                            careerForm.data
                                                                .start_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "start_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Tanggal Selesai
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={
                                                            careerForm.data
                                                                .end_date
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "end_date",
                                                                e.target.value,
                                                            )
                                                        }
                                                        onFocus={(event) => {
                                                            try {
                                                                event.currentTarget.showPicker?.();
                                                            } catch (error) {
                                                                console.warn(
                                                                    "Date picker gagal dibuka:",
                                                                    error,
                                                                );
                                                            }
                                                        }}
                                                        className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                        Catatan Tambahan
                                                    </label>
                                                    <textarea
                                                        rows="2"
                                                        value={
                                                            careerForm.data
                                                                .notes
                                                        }
                                                        onChange={(e) =>
                                                            careerForm.setData(
                                                                "notes",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                        placeholder="Deskripsi singkat tugas kepanitiaan"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* ACTION BUTTONS */}
                                        <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (editingCareerId) {
                                                        resetCareerForm();
                                                        setCareerMode("list");
                                                    } else {
                                                        closePopup();
                                                    }
                                                }}
                                                className="h-11 rounded-xl px-5 text-sm font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                                            >
                                                {editingCareerId
                                                    ? "Batal Edit"
                                                    : "Batal"}
                                            </button>

                                            <div className="flex gap-3">
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        careerForm.processing
                                                    }
                                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-8 text-sm font-semibold text-white shadow-md transition hover:bg-[#1f2255] disabled:cursor-wait disabled:opacity-60"
                                                >
                                                    {careerForm.processing
                                                        ? "Menyimpan..."
                                                        : editingCareerId
                                                          ? "Simpan Perubahan"
                                                          : "Simpan Riwayat"}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* NOMINATIVE UPDATE CONFIRMATION POPUP */}
                {popup === "nominative" && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm transition-opacity"
                        onClick={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !processingNominative
                            ) {
                                closePopup();
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="nominative-modal-title"
                            className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5"
                        >
                            {/* Top Close Button */}
                            <button
                                type="button"
                                onClick={closePopup}
                                disabled={processingNominative}
                                aria-label="Tutup"
                                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                                </svg>
                            </button>

                            <form onSubmit={handleResetNominative}>
                                {/* Icon & Header */}
                                <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
                                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#282B64]/10 text-[#282B64]">
                                        <svg
                                            className="h-6 w-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.8"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                                            />
                                        </svg>
                                    </div>

                                    <h2
                                        id="nominative-modal-title"
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Pembaruan Data Nominatif
                                    </h2>
                                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                                        Sistem akan mengirimkan notifikasi
                                        pengkinian data kepada seluruh karyawan
                                        aktif dan menjadwalkan reset otomatis.
                                    </p>
                                </div>

                                {/* Info Summary Box */}
                                <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs text-slate-600">
                                    <div className="flex items-center gap-2.5">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#282B64]" />
                                        <span>
                                            Notifikasi dikirim otomatis ke semua
                                            karyawan aktif.
                                        </span>
                                    </div>
                                    <div className="mt-2 flex items-center gap-2.5">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#282B64]" />
                                        <span>
                                            Status nominatif akan di-reset
                                            sesuai jadwal sistem.
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closePopup}
                                        disabled={processingNominative}
                                        className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
                                    >
                                        Batal
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={processingNominative}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255] focus:outline-none focus:ring-2 focus:ring-[#282B64]/40 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                                    >
                                        {processingNominative ? (
                                            <>
                                                <svg
                                                    className="h-4 w-4 animate-spin text-white"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    />
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                                    />
                                                </svg>
                                                <span>Memproses...</span>
                                            </>
                                        ) : (
                                            "Pengkinian Sekarang"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {selectedCareerLog && (
                    <div
                        className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/50 p-4 backdrop-blur-sm"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-title"
                                    onMouseDown={(event) => {
                                        if (
                                            event.target === event.currentTarget &&
                                            !deleting
                                        ) {
                                            setSelectedCareerLog(null);
                                        }
                                    }}
                                >
                                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                                        <div className="grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                            <Trash2 className="h-5 w-5" />
                                        </div>
                                        <h2
                                            id="delete-title"
                                            className="mt-4 text-lg font-bold text-neutral-900"
                                        >
                                            Hapus riwayat?
                                        </h2>
                                        <p className="mt-2 text-sm leading-6 text-neutral-600">
                                            Data <strong>{selectedCareerLog?.name}</strong>{" "}
                                            akan dihapus. Pastikan akun ini tidak masih
                                            digunakan pada pengajuan atau persetujuan cuti.
                                        </p>
                                        <div className="mt-6 flex justify-end gap-3">
                                            <button
                                                key="cancel-delete"
                                                type="button"
                                                onClick={() => setSelectedCareerLog(null)}
                                                disabled={deleting}
                                                className="h-10 rounded-xl border border-neutral-300 px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                key="confirm-delete"
                                                type="button"
                                                onClick={() => handleDeleteCareerLog(selectedCareerLog?.id)}
                                                disabled={deleting}
                                                className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
                                            >
                                                {deleting ? "Menghapus..." : "Ya, hapus"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                )}

                {/* EDIT USER POPUP - TABBED VERSION */}
                {popup == "editUser" && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                        onClick={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !processing
                            )
                                closePopup();
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                        >
                            <div className="flex items-start justify-between gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Edit Karyawan
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Perbarui data karyawan berdasarkan
                                        kategori di bawah.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closePopup}
                                    className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                                >
                                    ×
                                </button>
                            </div>

                            {/* TABS NAVIGATION */}
                            <div className="flex gap-6 border-b border-neutral-200 mb-6">
                                {["account", "personal", "work"].map(
                                    (tab, idx) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveTab(tab)}
                                            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                                                activeTab === tab
                                                    ? "border-[#484D91] text-[#484D91]"
                                                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                                            }`}
                                        >
                                            {idx === 0
                                                ? "1. Akun & Login"
                                                : idx === 1
                                                  ? "2. Data Diri"
                                                  : "3. Pekerjaan"}
                                        </button>
                                    ),
                                )}
                            </div>

                            <form
                                onSubmit={update}
                                className="flex flex-col gap-5 pl-2 max-h-[50vh] h-fit overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                            >
                                {/* TAB 1: ACCOUNT & LOGIN */}
                                {activeTab === "account" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div className="sm:col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Nama Lengkap{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        "name",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Nama lengkap karyawan"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                NIK{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={data.nik}
                                                onChange={(e) =>
                                                    setData(
                                                        "nik",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Nomor Induk Karyawan"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Password{" "}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="password"
                                                required
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Password login"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                No. Telepon
                                            </label>
                                            <input
                                                type="tel"
                                                value={data.num_tlp}
                                                onChange={(e) =>
                                                    setData(
                                                        "num_tlp",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="0812..."
                                            />
                                        </div>

                                        <div>
                                            <Dropdown
                                                label="Status Akun"
                                                list={[
                                                    { id: 1, name: "Aktif" },
                                                    {
                                                        id: 2,
                                                        name: "Tidak Aktif",
                                                    },
                                                ]}
                                                data={data.is_active}
                                                setData={(value) =>
                                                    setData("is_active", value)
                                                }
                                                errors={errors.is_active}
                                                placeholder="Pilih Status Akun"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* TAB 2: PERSONAL INFO */}
                                {activeTab === "personal" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div>
                                            <DropdownString
                                                label="Jenis Kelamin"
                                                list={[
                                                    "Perempuan",
                                                    "Laki-laki",
                                                ]}
                                                data={data.gender}
                                                setData={(value) =>
                                                    setData("gender", value)
                                                }
                                                errors={errors.gender}
                                                placeholder="Pilih Gender"
                                            />
                                        </div>

                                        <div>
                                            <DropdownString
                                                label="Status Agama"
                                                list={[
                                                    "Islam",
                                                    "Kristen",
                                                    "Katolik",
                                                    "Hindu",
                                                    "Buddha",
                                                    "Konghucu",
                                                ]}
                                                data={data.religion}
                                                setData={(value) =>
                                                    setData("religion", value)
                                                }
                                                errors={errors.religion}
                                                placeholder="Pilih Agama"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Tanggal Lahir
                                            </label>
                                            <input
                                                type="date"
                                                value={data.birth_date}
                                                onChange={(e) =>
                                                    setData(
                                                        "birth_date",
                                                        e.target.value,
                                                    )
                                                }
                                                onFocus={(event) => {
                                                    try {
                                                        event.currentTarget.showPicker?.();
                                                    } catch (error) {
                                                        console.warn(
                                                            "Date picker gagal dibuka:",
                                                            error,
                                                        );
                                                    }
                                                }}
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Alamat Lengkap
                                            </label>
                                            <textarea
                                                value={data.address}
                                                onChange={(e) =>
                                                    setData(
                                                        "address",
                                                        e.target.value,
                                                    )
                                                }
                                                rows="2"
                                                className="w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Alamat domisili saat ini"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* TAB 3: EMPLOYMENT & LEAVE */}
                                {activeTab === "work" && (
                                    <div className="grid gap-5 sm:grid-cols-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Tanggal Masuk
                                            </label>
                                            <input
                                                type="date"
                                                value={data.date_of_entry}
                                                onChange={(e) =>
                                                    setData(
                                                        "date_of_entry",
                                                        e.target.value,
                                                    )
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
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div>
                                            <DropdownString
                                                    label={"Kantor"}
                                                    list={officeList}
                                                    data={data.office}
                                                    setData={(value) =>
                                                        setData("office", value)
                                                    }
                                                    errors={errors.office}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Kantor"
                                                />
                                        </div>

                                        <div>
                                            <DropdownString
                                                label="Hirarki"
                                                list={[
                                                    "Guest",
                                                    "Staff",
                                                    "Kepala Bagian",
                                                    "Manager",
                                                    "Direksi",
                                                ]}
                                                data={data.hierarchy}
                                                setData={(value) =>
                                                    setData("hierarchy", value)
                                                }
                                                errors={errors.hierarchy}
                                                placeholder="Pilih Hirarki"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Divisi
                                            </label>
                                            <input
                                                type="text"
                                                value={data.division}
                                                onChange={(e) =>
                                                    setData(
                                                        "division",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="IT, HRD, Finance"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Nama Posisi
                                            </label>
                                            <input
                                                type="text"
                                                value={data.position_name}
                                                onChange={(e) =>
                                                    setData(
                                                        "position_name",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Staff, Manager"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Sisa Cuti Tahunan
                                            </label>
                                            <input
                                                type="number"
                                                value={
                                                    data.remaining_annual_leave
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "remaining_annual_leave",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                min="0"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Status Block Leave
                                            </label>
                                            <input
                                                type="text"
                                                value={data.blockleave_status}
                                                onChange={(e) =>
                                                    setData(
                                                        "blockleave_status",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Link Tanda Tangan
                                            </label>
                                            <input
                                                type="url"
                                                value={data.signature_link}
                                                onChange={(e) =>
                                                    setData(
                                                        "signature_link",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="https://..."
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* ACTION BUTTONS */}
                                <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={closePopup}
                                        className="h-11 rounded-xl px-5 text-sm font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                                    >
                                        Batal
                                    </button>

                                    <div className="flex gap-3">
                                        {activeTab !== "account" && (
                                            <button
                                                type="button"
                                                onClick={handlePrev}
                                                className="h-11 rounded-xl border border-neutral-200 px-5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
                                            >
                                                Kembali
                                            </button>
                                        )}

                                        {activeTab !== "work" && (
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="h-11 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white transition hover:bg-neutral-800"
                                            >
                                                Lanjut
                                            </button>
                                        )}

                                        {activeTab === "work" && (
                                            <button
                                                type="button"
                                                onClick={update}
                                                disabled={processing}
                                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-8 text-sm font-semibold text-white shadow-md transition hover:bg-[#1f2255] disabled:cursor-wait disabled:opacity-60"
                                            >
                                                {processing
                                                    ? "Menyimpan..."
                                                    : "Simpan perubahan"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {employeeToDelete && (
                    <div
                        className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/50 p-4 backdrop-blur-sm"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-title"
                        onMouseDown={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !deleting
                            ) {
                                setEmployeeToDelete(null);
                            }
                        }}
                    >
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                            <div className="grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                <Trash2 className="h-5 w-5" />
                            </div>
                            <h2
                                id="delete-title"
                                className="mt-4 text-lg font-bold text-neutral-900"
                            >
                                Hapus karyawan?
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-neutral-600">
                                Data <strong>{employeeToDelete.name}</strong>{" "}
                                akan dihapus. Pastikan akun ini tidak masih
                                digunakan pada pengajuan atau persetujuan cuti.
                            </p>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setEmployeeToDelete(null)}
                                    disabled={deleting}
                                    className="h-10 rounded-xl border border-neutral-300 px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={deleteEmployee}
                                    disabled={deleting}
                                    className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {deleting ? "Menghapus..." : "Ya, hapus"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </AuthenticatedLayout>
        </>
    );
}