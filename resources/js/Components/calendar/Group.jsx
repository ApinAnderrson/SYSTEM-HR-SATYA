import { X, Users, Check, CalendarDays, ChevronRight, Clock3, Plus, Edit3, Trash2, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { DropdownAvatar, DropdownAvatarMultipleEmployee } from "../reusable/Dropdown";
import { Field } from "../reusable/Field";
import { router } from "@inertiajs/react";
import AvatarDisplay from "../reusable/Avatar";


const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

// Taruh fungsi atau integrasikan di dalam komponen Group utama Anda
export default function Group({ 
    setPage,
    users = [],
    groupEvents,
}) {
    const [popup, setPopup] = useState(); // atau gunakan prop setPopup dari parent

    // State untuk form tambah grup baru
    const [groupName, setGroupName] = useState("");
    const [groupDescription, setGroupDescription] = useState("");
    const [loading, setLoading] = useState(false);

    const [selectedId, setSelectedId] = useState(null)
    const [processing, setProcessing] = useState(false);

    const members = [];
    
    const [addedMembers, setAddedMembers] = useState({
        selectedUsers: []
    });

    const handleCreateGroup = (e) => {
        e.preventDefault();
        if (!groupName.trim()) return;

        router.post(route('calendarGroup.store'), {
            groupName,
            addedMembers,
        })

        setLoading(true);
        // Simulasi proses simpan data grup (API call / state update)
        setTimeout(() => {
            setLoading(false);
            // TODO: Tambahkan logika untuk menyimpan grup ke database/state utama di sini

            // Tutup popup & reset form
            setGroupName("");
            setGroupDescription("");
            setPopup(null); // atau setPopup(null) sesuai props
        }, 500);
    };
    const handleEditGroup = (e, id) => {
        e.preventDefault();
        if (!groupName.trim()) return;

        router.put(route('calendarGroup.update', id), {
            groupName,
            addedMembers,
        })

        setLoading(true);
        // Simulasi proses simpan data grup (API call / state update)
        setTimeout(() => {
            setLoading(false);
            // TODO: Tambahkan logika untuk menyimpan grup ke database/state utama di sini

            // Tutup popup & reset form
            setGroupName("");
            setGroupDescription("");
            setPopup(null); // atau setPopup(null) sesuai props
        }, 500);
    };

    const deleteGroup = (id) => {
        if (!id) return;
        setProcessing(true);
        router.delete(route('calendarGroup.destroy', id), {
            preserveScroll: true,
            onSuccess: () => {
                setPopup("");
                setProcessing(false);
                setSelectedId(null);
                toast.success("Berhasil delete Group.");
            },
        })
    }

    console.log(groupEvents)

    return (
        <div className="flex justify-center">
            <div className="space-y-6 w-full max-w-7xl">
                {/* Brand hero */}
                <section className="relative isolate overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                    <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#F0C653]/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[#4698C2]/20 blur-3xl" />

                    <div className="relative flex flex-col gap-6 p-6 sm:p-8 sm:flex-row lg:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10 text-[#F0C653] shadow-inner">
                                <CalendarDays className="h-6 w-6" />
                            </div>

                            <div className="min-w-0">
                                <div className="mb-1 flex items-center gap-2 text-xs font-medium text-white/65">
                                    <span>Kalender Kerja</span>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                    <span className="text-white">Bulanan</span>
                                </div>
                                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                    Manajemen Grup
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-end gap-3">
                            <button
                                type="button"
                                onClick={setPage}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#F0C653] focus:ring-offset-2 focus:ring-offset-[#282B64]"
                            >
                                <CalendarDays className="h-4 w-4 text-[#F0C653]" />
                                Kalender
                            </button>

                            <div className="flex min-h-11 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
                                <Clock3 className="h-5 w-5 shrink-0 text-[#F0C653]" />
                                <div>
                                    <p className="text-[11px] leading-4 text-white/65">
                                        Hari ini
                                    </p>
                                    <p className="text-sm font-semibold">
                                        Lihat tanggal saat ini
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Group content */}
                <section className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                Daftar Grup
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Lihat dan atur anggota pada setiap grup kerja.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <button
                                onClick={() => setPopup("newGroup")}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255]"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah Group
                            </button>
                            {/* <label className="relative block">
                                <span className="sr-only">Cari grup</span>
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    placeholder="Cari grup..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4698C2] focus:ring-2 focus:ring-[#4698C2]/15 sm:w-56"
                                />
                            </label> */}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {groupEvents.map((group) => (
                            <article className="flex min-h-[500px] max-h-[340px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#282B64]/[0.07] text-[#282B64]">
                                            <Users className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="truncate font-semibold text-slate-900">
                                                {group.group_name}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
                                        <button
                                            type="button"
                                            aria-label="Edit grup"
                                            title="Edit grup"
                                            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-[#282B64]/[0.06] hover:text-[#282B64] focus:outline-none focus:ring-2 focus:ring-[#4698C2]/30"
                                            onClick={()=>{
                                                setPopup('edit')
                                                setGroupName(group.group_name)
                                                setSelectedId(group.id)
                                                group.members.map((member) => 
                                                setAddedMembers((prev) => ({
                                                    ...prev,
                                                    selectedUsers: [
                                                        ...(prev.selectedUsers || []),
                                                        {
                                                            username: member.user_details.name,
                                                            user_id: member.user_details.id
                                                        }
                                                    ]
                                                }))
                                            )
                                            }}                                   >
                                            <Edit3 className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Hapus grup"
                                            title="Hapus grup"
                                            onClick={()=>{
                                                setPopup('delete')
                                                setGroupName(group.group_name)
                                                setSelectedId(group.id)
                                            }}
                                            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-200"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Opsi grup lainnya"
                                            title="Opsi lainnya"
                                            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200"
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                                    <div>
                                        <p className="text-xs font-medium text-slate-500">
                                            Total anggota
                                        </p>
                                        <p className="mt-0.5 text-lg font-semibold text-slate-900">
                                            {group.members.length}
                                            <span className="ml-1 text-xs font-normal text-slate-500">
                                                orang
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex-1 p-4 overflow-y-auto">
                                    {group.members.length > 0 ? (
                                        <ul className="divide-y divide-slate-100">
                                            {group.members.map((member, index) => (
                                                <li
                                                    key={member.id ?? index}
                                                    className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50"
                                                >
                                                    <AvatarDisplay
                                                        employeeName={
                                                            member.user_details.name
                                                        }
                                                        className="h-10 w-10 shrink-0 text-sm"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-semibold capitalize text-slate-900">
                                                            {member.user_details.name}
                                                        </p>
                                                        <p className="mt-0.5 truncate text-xs text-slate-500">
                                                            {member.user_details.position_name ||
                                                                "—"}
                                                            {member.user_details.office
                                                                ? ` · ${member.user_details.office}`
                                                                : ""}
                                                        </p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center">
                                            <div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-[#282B64]/[0.07] text-[#282B64]">
                                                <Users className="h-5 w-5" />
                                            </div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Belum ada anggota
                                            </p>
                                            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                                                Anggota yang ditambahkan ke grup
                                                ini akan muncul di sini.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-slate-100 px-5 py-3">
                                    <button
                                        type="button"
                                        onClick={()=>{
                                            setPopup('addMembers')
                                            setGroupName(group.group_name)
                                            setSelectedId(group.id)
                                            group.members.map((member) => 
                                                setAddedMembers((prev) => ({
                                                    ...prev,
                                                    selectedUsers: [
                                                        ...(prev.selectedUsers || []),
                                                        {
                                                            username: member.user_details.name,
                                                            user_id: member.user_details.id
                                                        }
                                                    ]
                                                }))
                                            )
                                        }}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#282B64]/15 px-3 py-2.5 text-sm font-medium text-[#282B64] transition hover:border-[#282B64]/30 hover:bg-[#282B64]/[0.04] focus:outline-none focus:ring-2 focus:ring-[#4698C2]/30"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Tambah anggota
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
            ;{/* Modal / Popup Tambah Grup Baru */}
            {popup === "newGroup" && (
                <div onClick={()=>{
                        setPopup(null)
                        setAddedMembers((prev)=>({
                            ...prev,
                            selectedUsers: []
                        }))
                    }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div
                        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header Modal */}
                        <div className="flex items-center justify-between border-b rounded-2xl border-slate-100 px-6 py-4 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#282B64]/[0.07] text-[#282B64]">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        Tambah Grup Baru
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Buat grup kerja baru untuk mengorganisir
                                        anggota.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setPopup(null)}
                                className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form
                            onSubmit={handleCreateGroup}
                            className="p-6 space-y-4"
                        >
                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Nama Grup{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={groupName}
                                    onChange={(e) =>
                                        setGroupName(e.target.value)
                                    }
                                    placeholder="Contoh: Tim Development / Marketing"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4698C2] focus:ring-2 focus:ring-[#4698C2]/15"
                                />
                            </div>

                            <div className="grid gap-5">
                                <DropdownAvatarMultipleEmployee
                                    label={"Pilih Karyawan"}
                                    list={users}
                                    data={addedMembers}
                                    setData={(value) =>
                                        setAddedMembers((prev) => ({
                                            ...prev,
                                            selectedUsers: [
                                                ...(prev.selectedUsers || []),
                                                {
                                                    username: value.name,
                                                    user_id: value.id,
                                                },
                                            ],
                                        }))
                                    }
                                    setRemoveData={(value) => {
                                        // 1. Ambil ID apakah dari objek (value.id / value.user_id) atau langsung nilainya jika value adalah string/number
                                        const targetId =
                                            typeof value === "object"
                                                ? (value.id ?? value.user_id)
                                                : value;

                                        console.log(
                                            "Target ID to remove:",
                                            targetId,
                                        );

                                        setAddedMembers((prev) => ({
                                            ...prev,
                                            selectedUsers: (
                                                prev.selectedUsers || []
                                            ).filter(
                                                (user) =>
                                                    String(user.user_id) !==
                                                    String(targetId),
                                            ),
                                        }));
                                    }}
                                    // errors={errors.substitute_user_id}
                                    inputClass={inputClass}
                                    placeholder="Pilih karyawan pengganti"
                                    required={true}
                                />
                            </div>

                            {/* Footer Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setPopupState(null)}
                                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !groupName.trim()}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255] focus:outline-none focus:ring-2 focus:ring-[#282B64]/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <span>Menyimpan...</span>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            Simpan Grup
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {(popup === "edit" || popup === 'addMembers') && (
                <div onClick={()=>{
                        setPopup(null)
                        setAddedMembers((prev)=>({
                            ...prev,
                            selectedUsers: []
                        }))
                    }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div
                        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header Modal */}
                        <div className="flex items-center justify-between border-b rounded-2xl border-slate-100 px-6 py-4 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#282B64]/[0.07] text-[#282B64]">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        Ubah Grup
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Buat grup kerja baru untuk mengorganisir
                                        anggota.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setPopup(null)}
                                className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form
                            // onSubmit={handleEditGroup}
                            className="p-6 space-y-4"
                        >
                            <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Nama Grup{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={groupName}
                                    onChange={(e) =>
                                        setGroupName(e.target.value)
                                    }
                                    placeholder="Contoh: Tim Development / Marketing"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4698C2] focus:ring-2 focus:ring-[#4698C2]/15"
                                />
                            </div>

                            <div className="grid gap-5">
                                <DropdownAvatarMultipleEmployee
                                    label={"Pilih Karyawan"}
                                    list={users}
                                    data={addedMembers}
                                    setData={(value) =>
                                        setAddedMembers((prev) => ({
                                            ...prev,
                                            selectedUsers: [
                                                ...(prev.selectedUsers || []),
                                                {
                                                    username: value.name,
                                                    user_id: value.id,
                                                },
                                            ],
                                        }))
                                    }
                                    setRemoveData={(value) => {
                                        // 1. Ambil ID apakah dari objek (value.id / value.user_id) atau langsung nilainya jika value adalah string/number
                                        const targetId =
                                            typeof value === "object"
                                                ? (value.id ?? value.user_id)
                                                : value;

                                        console.log(
                                            "Target ID to remove:",
                                            targetId,
                                        );

                                        setAddedMembers((prev) => ({
                                            ...prev,
                                            selectedUsers: (
                                                prev.selectedUsers || []
                                            ).filter(
                                                (user) =>
                                                    String(user.user_id) !==
                                                    String(targetId),
                                            ),
                                        }));
                                    }}
                                    // errors={errors.substitute_user_id}
                                    inputClass={inputClass}
                                    placeholder="Pilih karyawan pengganti"
                                    required={true}
                                />
                            </div>

                            {/* Footer Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setPopupState(null)}
                                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    onClick={(e) => handleEditGroup(e, selectedId)}
                                    disabled={loading || !groupName.trim()}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255] focus:outline-none focus:ring-2 focus:ring-[#282B64]/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <span>Menyimpan...</span>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            Simpan Perubahan
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {popup === "delete" && (
                <div
                                    onClick={(event) => {
                                        if (event.target === event.currentTarget) {
                                            setPopup(null);
                                            setSelectedId(null);
                                            setProcessing(false);
                                        }
                                    }}
                                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                                >
                                    <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
                                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                                            <Trash2 className="h-6 w-6" />
                                        </div>
                
                                        <h3 className="text-lg font-bold text-neutral-900">
                                            Hapus Pertanyaan?
                                        </h3>
                
                                        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                                            Apakah kamu yakin ingin menghapus pertanyaan ini?
                                            Pilihan jawaban terkait juga sebaiknya dihapus
                                            melalui controller. Tindakan ini tidak dapat
                                            dibatalkan.
                                        </p>
                
                                        <div className="mt-6 flex justify-end gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setPopup(null)}
                                                className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
                                            >
                                                Batal
                                            </button>
                
                                            <button
                                                type="button"
                                                onClick={()=>deleteGroup(selectedId)}
                                                disabled={processing}
                                                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                                            >
                                                {processing ? "Menghapus..." : "Ya, Hapus"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
            )}
        </div>
    );
}

