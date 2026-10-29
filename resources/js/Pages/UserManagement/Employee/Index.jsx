import AvatarDisplay from "@/Components/reusable/Avatar";
import { Dropdown, DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    Building2,
    Edit3,
    Plus,
    Search,
    Trash2,
    UserRound,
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
    const active = employee.is_active ?? employee.is_active;
    return active === true || active === 1 || active === "1"
        ? "active"
        : "inactive";
}

export default function EmployeeIndex({ auth, employees, filters = {} }) {
    const rows = employees?.data ?? employees ?? [];

    const [popup, setPopup] = useState("");
    const [search, setSearch] = useState(filters.search ?? "");
    const [status, setStatus] = useState(filters.status ?? "");
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [activeTab, setActiveTab] = useState("account"); // 'account', 'personal', or 'work'
    const [selectedEditId, setSelectedId] = useState('');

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

    // Form setup for new employee
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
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
            marriage_status: "",
            worship_visit: "",
            birth_date: "",
            date_of_entry: "",
            remaining_annual_leave: 0,
            blockleave_status: "",
            password: "",
            signature_link: "",
            num_tlp: "",
        });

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

        router.delete(`/karyawan/${employeeToDelete.id}`, {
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
        
        router.put(route('karyawan.update', {id: selectedEditId}), 
        data, {
            onSuccess: () => {
                setPopup("");
                setSelectedId(null);
                toast.success('Berhasil update data karyawan.')
            }
        }
    )
    }

    function closePopup() {
        setPopup("");
        setActiveTab("account");
        reset();
        // clearErrors();
    }

    console.log(data);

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

                        <button
                            onClick={() => setPopup("newUser")}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255]"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Karyawan
                        </button>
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

                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(event.target.value)
                                }
                                className="h-11 rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91] sm:w-44"
                            >
                                <option value="">Semua status</option>
                                <option value="active">Aktif</option>
                                <option value="inactive">Tidak aktif</option>
                            </select>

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

                                            console.log(employee)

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
                                                            onClick={() =>{
                                                                    setData({
                                                                        nik: employee.nik,
                                                                        is_active: employee.is_active,
                                                                        name: employee.name,
                                                                        religion: employee.religion,
                                                                        gender: employee.gender,
                                                                        office: employee.office,
                                                                        hierarchy: employee.hierarchy,
                                                                        position_name: employee.position_name,
                                                                        division: employee.division,
                                                                        address: employee.address,
                                                                        marriage_status: employee.marriage_status,
                                                                        worship_visit: employee.worship_visit,
                                                                        birth_date: employee.birth_date,
                                                                        date_of_entry: employee.date_of_entry,
                                                                        remaining_annual_leave: employee.remaining_annual_leave,
                                                                        blockleave_status: employee.blockleave_status,
                                                                        password: employee.password,
                                                                        signature_link: employee.signature_link,
                                                                        num_tlp: employee.num_tlp,
                                                                    })
                                                                    setPopup("editUser")
                                                                    setSelectedId(employee.id)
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

                                        <div>
                                            <DropdownString
                                                label="Status Pernikahan"
                                                list={[
                                                    "Belum Menikah",
                                                    "Menikah",
                                                    "Cerai Hidup",
                                                    "Cerai Mati",
                                                ]}
                                                data={data.marriage_status}
                                                setData={(value) =>
                                                    setData(
                                                        "marriage_status",
                                                        value,
                                                    )
                                                }
                                                errors={errors.marriage_status}
                                                placeholder="Pilih Status Pernikahan"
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
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Kantor
                                            </label>
                                            <input
                                                type="text"
                                                value={data.office}
                                                onChange={(e) =>
                                                    setData(
                                                        "office",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Pusat, Cabang, dll"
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
                                                    setData(
                                                        "hierarchy",
                                                        value,
                                                    )
                                                }
                                                errors={errors.hierarchy}
                                                placeholder="Pilih Status Pernikahan"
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

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Kunjungan Ibadah
                                            </label>
                                            <input
                                                type="text"
                                                value={data.worship_visit}
                                                onChange={(e) =>
                                                    setData(
                                                        "worship_visit",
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
                
                {/* NEW USER POPUP - TABBED VERSION */}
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

                                        <div>
                                            <DropdownString
                                                label="Status Pernikahan"
                                                list={[
                                                    "Belum Menikah",
                                                    "Menikah",
                                                    "Cerai Hidup",
                                                    "Cerai Mati",
                                                ]}
                                                data={data.marriage_status}
                                                setData={(value) =>
                                                    setData(
                                                        "marriage_status",
                                                        value,
                                                    )
                                                }
                                                errors={errors.marriage_status}
                                                placeholder="Pilih Status Pernikahan"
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
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Kantor
                                            </label>
                                            <input
                                                type="text"
                                                value={data.office}
                                                onChange={(e) =>
                                                    setData(
                                                        "office",
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-11 w-full rounded-xl border-neutral-300 text-sm focus:border-[#484D91] focus:ring-[#484D91]"
                                                placeholder="Pusat, Cabang, dll"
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
                                                    setData(
                                                        "hierarchy",
                                                        value,
                                                    )
                                                }
                                                errors={errors.hierarchy}
                                                placeholder="Pilih Status Pernikahan"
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

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                                                Kunjungan Ibadah
                                            </label>
                                            <input
                                                type="text"
                                                value={data.worship_visit}
                                                onChange={(e) =>
                                                    setData(
                                                        "worship_visit",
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
