"use client";

import React, { useState, useEffect } from "react";
import {
    CalendarDays,
    Edit3,
    Trash2,
    X,
    PlusCircle,
    Clock,
    AlertTriangle,
    ArrowLeft,
    CheckSquare,
    Info,
    FileText,
} from "lucide-react";
import { DropdownGroup, DropdownString } from "../reusable/Dropdown";

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

export const EventModal = ({
    isOpen,
    onClose,
    initialDate = "",
    events = [], // Daftar agenda yang tersedia (misal: agenda pada tanggal tersebut)
    onCreate,
    onEdit,
    onDelete, // Menerima array ID: (selectedIds) => { ... }
    groupEvents,
}) => {
    const [activeTab, setActiveTab] = useState("create"); // 'create' | 'edit' | 'delete'
    

    console.log(events)

    // State untuk alur Edit
    const [selectedEventIdToEdit, setSelectedEventIdToEdit] = useState("");
    const [isEditingForm, setIsEditingForm] = useState(false);
    const [editFormData, setEditFormData] = useState({
        id: "",
        title: "",
        date: "",
        start_time: "",
        category: "",
        group: "",
        description: "",
    });

    // State untuk alur Delete (multi-select checkbox)
    const [selectedIdsToDelete, setSelectedIdsToDelete] = useState([]);

    console.log(initialDate);

    // State untuk Form Create
    const [createData, setCreateData] = useState({
        title: "",
        date: initialDate,
        start_time: "09:00",
        category: "Libur",
        group: "",
        description: "",
    });

    // Reset saat modal dibuka/tutup atau tanggal berubah
    useEffect(() => {
        if (isOpen) {
            setCreateData({
                title: "",
                date: initialDate || "",
                start_time: "09:00",
                category: "Libur",
                group: "",
                description: "",
            });
            setActiveTab("details");
            setIsEditingForm(false);
            setSelectedEventIdToEdit("");
            setSelectedIdsToDelete([]);
        };
    }, [initialDate, isOpen]);

    if (!isOpen) return null;

    // --- HANDLER CREATE ---
    const handleCreateSubmit = (e) => {
        e.preventDefault();
        
        const resetAndClose = () => {
            setCreateData({
                title: "",
                date: initialDate,
                start_time: "09:00",
                category: "Libur",
                group: "",
                description: "",
            });

            onClose();
        }

        if (onCreate) {
            onCreate(createData, resetAndClose);
        }

        onClose();
    };

    // --- HANDLER EDIT ---
    const handleProceedToEditForm = () => {
        const targetEvent = events.find(
            (ev) => String(ev.id) === String(selectedEventIdToEdit),
        );
        if (targetEvent) {
            setEditFormData({
                id: targetEvent.id,
                title: targetEvent.title || "",
                date: targetEvent.date || initialDate,
                category: targetEvent.category || "",
                group: targetEvent.group || "",
                start_time: targetEvent.start_time || "09:00",
                description: targetEvent.description || "",
            });
            setIsEditingForm(true);
        }
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();

        const resetAndClose = () => {
            setCreateData({
                id: "",
                title: "",
                date: "",
                group: "",
                category: "",
                start_time: "",
                description: "",
            });

            onClose();
        };

        if (onEdit) onEdit(editFormData, resetAndClose);

        onClose();
    };

    // --- HANDLER DELETE ---
    const toggleSelectDelete = (id) => {
        console.log(id);
        setSelectedIdsToDelete((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id],
        );
    };

    // console.log(selectedIdsToDelete);

    const handleSelectAllDelete = () => {
        if (selectedIdsToDelete.length === events.length) {
            setSelectedIdsToDelete([]);
        } else {
            setSelectedIdsToDelete(events.map((ev) => ev.id));
        }
    };

    const handleDeleteSubmit = (e) => {
        e.preventDefault();
        if (selectedIdsToDelete.length === 0) return;
        if (onDelete) onDelete(selectedIdsToDelete);
        onClose();
    };

    console.log(editFormData);

    <form onSubmit={handleCreateSubmit} className="space-y-4">
        <div>
            <label className="text-xs font-medium text-neutral-700">
                Judul Agenda <span className="text-rose-500">*</span>
            </label>
            <input
                required
                type="text"
                placeholder="Contoh: Rapat Koordinasi Tim"
                value={createData.title}
                onChange={(e) =>
                    setCreateData({
                        ...createData,
                        title: e.target.value,
                    })
                }
                className={inputClass}
            />
        </div>

        <DropdownString
            label={"Kategori"}
            list={["Libur", "Birthday", "Event"]}
            data={createData.category}
            setData={(value) =>
                setCreateData({
                    ...createData,
                    category: value,
                })
            }
            placeholder="Pilih Kategori"
        />

        <div
            className={`grid ${createData.category !== "Event" ? "grid-cols-1" : "grid-cols-2"} gap-3`}
        >
            <div>
                <label className="text-xs font-medium text-neutral-700">
                    Tanggal <span className="text-rose-500">*</span>
                </label>
                <input
                    required
                    type="date"
                    value={createData.date}
                    onChange={(e) =>
                        setCreateData({
                            ...createData,
                            date: e.target.value,
                        })
                    }
                    onFocus={(event) => {
                        try {
                            event.currentTarget.showPicker?.();
                        } catch (error) {
                            console.warn("Date picker gagal dibuka", error);
                        }
                    }}
                    className={inputClass}
                />
            </div>
            {createData.category === "Event" && (
                <div>
                    <label className="text-xs font-medium text-neutral-700">
                        Waktu Mulai
                    </label>
                    <input
                        type="time"
                        value={createData.start_time}
                        onChange={(e) =>
                            setCreateData({
                                ...createData,
                                start_time: e.target.value,
                            })
                        }
                        onFocus={(event) => {
                            try {
                                event.currentTarget.showPicker?.();
                            } catch (error) {
                                console.warn("Date picker gagal dibuka", error);
                            }
                        }}
                        className={inputClass}
                    />
                </div>
            )}
        </div>

        {createData.category === "Event" && (
            <div>
                <label className="text-xs font-medium text-neutral-700">
                    Keterangan
                </label>
                <textarea
                    rows={3}
                    placeholder="Catatan tambahan agenda..."
                    value={createData.description}
                    onChange={(e) =>
                        setCreateData({
                            ...createData,
                            description: e.target.value,
                        })
                    }
                    className={`${inputClass} resize-none`}
                />
            </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
            >
                Batal
            </button>
            <button
                type="submit"
                className="rounded-xl bg-[#484D91] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#484D91]/20 transition hover:bg-[#3B407E]"
            >
                Simpan Agenda
            </button>
        </div>
    </form>;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center  p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-[#282B64]/40 backdrop-blur-xs transition-opacity"
                onClick={onClose}
            />

            {/* Card Dialog */}
            <div className="relative z-10 w-full max-w-lg rounded-2xl border flex flex-col max-h-[50vh] border-neutral-200 bg-white shadow-2xl transition-all">
                {/* Header Modal */}
                <div className="flex items-center shrink-0 justify-between border-b border-neutral-100 px-6 py-4">
                    <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                            <CalendarDays className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-neutral-900">
                                {isEditingForm
                                    ? "Ubah Detail Agenda"
                                    : "Manajemen Agenda"}
                            </h3>
                            <p className="text-xs text-neutral-400">
                                {initialDate
                                    ? `Tanggal: ${initialDate}`
                                    : "Kelola agenda kegiatan"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Tab Segmen Navigasi (Sembunyikan saat sedang di form edit mendalam) */}
                {!isEditingForm && (
                    <div className="border-b border-neutral-100 shrink-0 bg-neutral-50/70 p-2">
                        <div className="grid grid-cols-4 gap-1 rounded-xl bg-neutral-200/60 p-1">
                            <button
                                type="button"
                                onClick={() => setActiveTab("details")}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                                    activeTab === "details"
                                        ? "bg-white text-[#484D91] shadow-xs"
                                        : "text-neutral-600 hover:text-neutral-900"
                                }`}
                            >
                                <Info className="h-3.5 w-3.5" />
                                <span>Details</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab("create")}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                                    activeTab === "create"
                                        ? "bg-white text-[#484D91] shadow-xs"
                                        : "text-neutral-600 hover:text-neutral-900"
                                }`}
                            >
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span>Tambah</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab("edit")}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                                    activeTab === "edit"
                                        ? "bg-white text-[#484D91] shadow-xs"
                                        : "text-neutral-600 hover:text-neutral-900"
                                }`}
                            >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Ubah</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab("delete")}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                                    activeTab === "delete"
                                        ? "bg-white text-rose-600 shadow-xs"
                                        : "text-neutral-600 hover:text-rose-600"
                                }`}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Hapus</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Konten Segmen */}
                <div className="p-6 flex-1 min-h-0 overflow-auto">
                    {/* ==================== 1. SEGMEN CREATE ==================== */}
                    {activeTab === "details" && (
                        <div className="space-y-4">
                            {events.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-400">
                                    Tidak ada agenda yang tersedia pada tanggal
                                    ini.
                                </div>
                            ) : (
                                events.map((e, i) => (
                                    <>
                                        {/* Judul & Kategori */}
                                        <div className="rounded-xl border border-neutral-100 bg-neutral-50/50 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <span className="text-[11px] font-medium tracking-wide text-neutral-400 uppercase">
                                                        Judul Agenda
                                                    </span>
                                                    <h3 className="mt-0.5 text-base font-semibold text-neutral-900 break-words">
                                                        {e.title || "-"}
                                                    </h3>
                                                </div>

                                                {e.category && (
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${
                                                            e.category ===
                                                            "Libur"
                                                                ? "bg-rose-50 text-rose-700 border border-rose-100"
                                                                : e.category ===
                                                                    "Birthday"
                                                                  ? "bg-amber-50 text-amber-700 border border-amber-100"
                                                                  : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                                        }`}
                                                    >
                                                        {e.category}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Info Waktu & Tanggal */}
                                        <div
                                            className={`grid ${
                                                e.category === "Event" &&
                                                e.start_time
                                                    ? "grid-cols-1 sm:grid-cols-2"
                                                    : "grid-cols-1"
                                            } gap-3`}
                                        >
                                            <div className="flex items-center gap-3 rounded-xl border border-neutral-200/80 bg-white p-3.5">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                                                    <CalendarDays className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[11px] font-medium text-neutral-400">
                                                        Tanggal
                                                    </p>
                                                    <p className="text-sm font-semibold text-neutral-800">
                                                        {createData.date
                                                            ? new Date(
                                                                  `${createData.date}T00:00:00`,
                                                              ).toLocaleDateString(
                                                                  "id-ID",
                                                                  {
                                                                      weekday:
                                                                          "long",
                                                                      day: "numeric",
                                                                      month: "long",
                                                                      year: "numeric",
                                                                  },
                                                              )
                                                            : "-"}
                                                    </p>
                                                </div>
                                            </div>

                                            {e.category === "Event" &&
                                                e.start_time && (
                                                    <div className="flex items-center gap-3 rounded-xl border border-neutral-200/80 bg-white p-3.5">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                                                            <Clock className="h-4 w-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[11px] font-medium text-neutral-400">
                                                                Waktu Mulai
                                                            </p>
                                                            <p className="text-sm font-semibold text-neutral-800">
                                                                {e.start_time}{" "}
                                                                WIB
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>

                                        {/* Keterangan Tambahan */}
                                        {e.category === "Event" &&
                                            e.description && (
                                                <div className="rounded-xl border border-neutral-200/80 bg-white p-4">
                                                    <div className="flex items-center gap-2 text-neutral-500 mb-2">
                                                        <FileText className="h-4 w-4 text-neutral-400" />
                                                        <span className="text-xs font-medium text-neutral-500">
                                                            Keterangan
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-neutral-700 whitespace-pre-wrap leading-relaxed">
                                                        {e.description}
                                                    </p>
                                                </div>
                                            )}
                                    </>
                                ))
                            )}

                            {/* Footer Action */}
                            <div className="flex items-center justify-end pt-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 transition"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === "create" && (
                        <form
                            onSubmit={handleCreateSubmit}
                            className="space-y-4"
                        >
                            <div>
                                <label className="text-xs font-medium text-neutral-700">
                                    Judul Agenda{" "}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Contoh: Rapat Koordinasi Tim"
                                    value={createData.title}
                                    onChange={(e) =>
                                        setCreateData({
                                            ...createData,
                                            title: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <DropdownGroup
                                label={"Group"}
                                list={groupEvents}
                                data={createData.group}
                                setData={(value) =>
                                    setCreateData({
                                        ...createData,
                                        group: value,
                                    })
                                }
                                placeholder="Pilih Kategori"
                            />

                            <DropdownString
                                label={"Kategori"}
                                list={["Libur", "Birthday", "Event"]}
                                data={createData.category}
                                setData={(value) =>
                                    setCreateData({
                                        ...createData,
                                        category: value,
                                    })
                                }
                                placeholder="Pilih Kategori"
                            />

                            <div
                                className={`grid ${createData.category !== "Event" ? "grid-cols-1" : "grid-cols-2"} gap-3`}
                            >
                                <div>
                                    <label className="text-xs font-medium text-neutral-700">
                                        Tanggal{" "}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={createData.date}
                                        onChange={(e) =>
                                            setCreateData({
                                                ...createData,
                                                date: e.target.value,
                                            })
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
                                {createData.category === "Event" && (
                                    <div>
                                        <label className="text-xs font-medium text-neutral-700">
                                            Waktu Mulai
                                        </label>
                                        <input
                                            type="time"
                                            value={createData.start_time}
                                            onChange={(e) =>
                                                setCreateData({
                                                    ...createData,
                                                    start_time: e.target.value,
                                                })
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
                                )}
                            </div>

                            {createData.category === "Event" && (
                                <div>
                                    <label className="text-xs font-medium text-neutral-700">
                                        Keterangan
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Catatan tambahan agenda..."
                                        value={createData.description}
                                        onChange={(e) =>
                                            setCreateData({
                                                ...createData,
                                                description: e.target.value,
                                            })
                                        }
                                        className={`${inputClass} resize-none`}
                                    />
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#484D91] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#484D91]/20 transition hover:bg-[#3B407E]"
                                >
                                    Simpan Agenda
                                </button>
                            </div>
                        </form>
                    )}

                    {/* ==================== 2. SEGMEN EDIT ==================== */}
                    {activeTab === "edit" && !isEditingForm && (
                        <div className="space-y-4">
                            <p className="text-xs font-medium text-neutral-600">
                                Pilih salah satu agenda yang ingin Anda
                                perbarui:
                            </p>

                            {events.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-400">
                                    Tidak ada agenda yang tersedia pada tanggal
                                    ini.
                                </div>
                            ) : (
                                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                                    {events
                                        .filter((e) => e.date === initialDate)
                                        .map((ev) => (
                                            <label
                                                key={ev.id}
                                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                                                    String(
                                                        selectedEventIdToEdit,
                                                    ) === String(ev.id)
                                                        ? "border-[#484D91] bg-[#484D91]/5 shadow-xs"
                                                        : "border-neutral-200 hover:border-neutral-300 bg-white"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        name="editEventSelection"
                                                        value={ev.id}
                                                        checked={
                                                            String(
                                                                selectedEventIdToEdit,
                                                            ) === String(ev.id)
                                                        }
                                                        onChange={() =>
                                                            setSelectedEventIdToEdit(
                                                                ev.id,
                                                            )
                                                        }
                                                        className="h-4 w-4 text-[#484D91] focus:ring-[#484D91]"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-semibold text-neutral-800">
                                                            {ev.title}
                                                        </p>
                                                        <p className="text-xs text-neutral-400">
                                                            {ev.start_time
                                                                ? `Pukul ${ev.start_time}`
                                                                : "Sepanjang hari"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </label>
                                        ))}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    disabled={!selectedEventIdToEdit}
                                    onClick={handleProceedToEditForm}
                                    className="rounded-xl bg-[#484D91] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#484D91]/20 transition hover:bg-[#3B407E] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Lanjut Edit
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Form Popup Kedua (Ganti Tampilan saat agenda dipilih untuk diedit) */}
                    {activeTab === "edit" && isEditingForm && (
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-medium text-neutral-700">
                                    Judul Agenda{" "}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    required
                                    type="text"
                                    value={editFormData.title}
                                    onChange={(e) =>
                                        setEditFormData({
                                            ...editFormData,
                                            title: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <DropdownGroup
                                label={"Group"}
                                list={groupEvents}
                                data={editFormData.group}
                                setData={(value) =>
                                    setEditFormData({
                                        ...editFormData,
                                        group: value,
                                    })
                                }
                                placeholder="Pilih Kategori"
                            />

                            <DropdownString
                                label={"Kategori"}
                                list={["Libur", "Birthday", "Event"]}
                                data={editFormData.category}
                                setData={(value) =>
                                    setEditFormData({
                                        ...editFormData,
                                        category: value,
                                    })
                                }
                                placeholder="Pilih Kategori"
                            />

                            <div
                                className={`grid ${editFormData.category !== "Event" ? "grid-cols-1" : "grid-cols-2"} gap-3`}
                            >
                                {/* <div>
                                    <label className="text-xs font-medium text-neutral-700">
                                        Tanggal
                                    </label>
                                    <input
                                        type="date"
                                        value={editFormData.date}
                                        onChange={(e) =>
                                            setEditFormData({
                                                ...editFormData,
                                                date: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div> */}
                                <div>
                                    <label className="text-xs font-medium text-neutral-700">
                                        Tanggal{" "}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={editFormData.date}
                                        onChange={(e) =>
                                            setEditFormData({
                                                ...editFormData,
                                                date: e.target.value,
                                            })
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
                                {editFormData.category === "Event" && (
                                    <div>
                                        <label className="text-xs font-medium text-neutral-700">
                                            Waktu Mulai
                                        </label>
                                        <input
                                            type="time"
                                            value={editFormData.start_time}
                                            onChange={(e) =>
                                                setEditFormData({
                                                    ...editFormData,
                                                    start_time: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                )}
                            </div>

                            {editFormData.category === "Event" && (
                                <div>
                                    <label className="text-xs font-medium text-neutral-700">
                                        Keterangan
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editFormData.description}
                                        onChange={(e) =>
                                            setEditFormData({
                                                ...editFormData,
                                                description: e.target.value,
                                            })
                                        }
                                        className={`${inputClass} resize-none`}
                                    />
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-3">
                                <button
                                    type="button"
                                    onClick={() => setIsEditingForm(false)}
                                    className="flex items-center gap-1.5 rounded-xl border border-neutral-200 px-3.5 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Pilih Lain</span>
                                </button>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className="rounded-xl bg-[#484D91] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#484D91]/20 transition hover:bg-[#3B407E]"
                                    >
                                        Simpan Perubahan
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* ==================== 3. SEGMEN DELETE (CHECKBOX) ==================== */}
                    {activeTab === "delete" && (
                        <form
                            onSubmit={handleDeleteSubmit}
                            className="space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-neutral-600">
                                    Pilih agenda yang ingin dihapus:
                                </p>
                                {/* {events.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleSelectAllDelete}
                                        className="text-xs font-semibold text-[#484D91] hover:underline"
                                    >
                                        {selectedIdsToDelete.length ===
                                        events.length
                                            ? "Batal Pilih Semua"
                                            : "Pilih Semua"}
                                    </button>
                                )} */}
                            </div>

                            {events.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-400">
                                    Tidak ada agenda untuk dihapus pada tanggal
                                    ini.
                                </div>
                            ) : (
                                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                                    {events
                                        .filter((e) => e.date === initialDate)
                                        .map((ev) => {
                                            const isChecked =
                                                selectedIdsToDelete.includes(
                                                    ev.id,
                                                );
                                            return (
                                                <label
                                                    key={ev.id}
                                                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                                                        isChecked
                                                            ? "border-rose-400 bg-rose-50/40"
                                                            : "border-neutral-200 bg-white hover:border-neutral-300"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() =>
                                                                toggleSelectDelete(
                                                                    ev.id,
                                                                )
                                                            }
                                                            className="h-4 w-4 rounded border-neutral-300 text-rose-600 focus:ring-rose-500"
                                                        />
                                                        <div>
                                                            <p className="text-sm font-semibold text-neutral-800">
                                                                {ev.title}
                                                            </p>
                                                            <p className="text-xs text-neutral-400">
                                                                {ev.start_time
                                                                    ? `Pukul ${ev.start_time}`
                                                                    : "Sepanjang hari"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                </div>
                            )}

                            {/* Alert Peringatan jika ada yang dipilih */}
                            {selectedIdsToDelete.length > 0 && (
                                <div className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800">
                                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                                    <span>
                                        Anda memilih{" "}
                                        <b>
                                            {selectedIdsToDelete.length} agenda
                                        </b>{" "}
                                        untuk dihapus permanen.
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={selectedIdsToDelete.length === 0}
                                    className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-rose-600/20 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Hapus ({selectedIdsToDelete.length})
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};
