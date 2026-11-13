import React, { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import {
    ChevronRight,
    Award,
    Clock,
    ChevronsRight,
    ClipboardList,
    Plus,
    Edit,
    Trash,
    HelpCircle,
    X,
    Trash2,
    User,
} from "lucide-react";
import { toast } from "sonner";

export default function QuizIndex({ auth, quizzes, approvedQuizRequest }) {
    const [popup, setPopup] = useState(""); // "" | "deleteQuiz"
    const [selectedId, setSelectedId] = useState(null);
    const [tab, setTab] = useState('daftar');
    const [username, setUsername] = useState('');
    // const [selectedId, setSelectedId] = useState('');

    const handleDeleteQuizSubmit = (e) => {
        if (e && typeof e.preventDefault === "function") {
            e.preventDefault();
        }

        router.delete(route("quizzes.delete", { quiz: selectedId }), {
            onSuccess: () => {
                setPopup("");
                setSelectedId(null);
            },
        });
    };

    return (
        <AuthenticatedLayout user={auth?.user}>
            <Head title="Daftar Kuis - Learn & Grow" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-8 py-4">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                                <div className="max-w-2xl">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <span>Learn & Grow</span>
                                        <ChevronsRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Daftar Kuis
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-3">
                                        <ClipboardList className="h-8 w-8 text-[#F0C653]" />
                                        Perpustakaan Kuis & Evaluasi
                                    </h1>
                                    <p className="mt-4 text-base leading-relaxed text-white/80">
                                        Kelola dan lihat daftar seluruh kuis
                                        beserta jumlah pertanyaan di dalamnya.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Tab Headers */}
                    <div className="w-full flex border-b border-gray-200">
                        <button
                            onClick={() => setTab("daftar")}
                            className={`w-fit px-5 py-3 font-medium text-sm sm:text-base transition-colors duration-200 focus:outline-none ${
                                tab === "daftar"
                                    ? "border-b-2 border-[#282B64] text-[#282B64]"
                                    : "text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
                            }`}
                        >
                            Daftar Kuis
                        </button>

                        <button
                            onClick={() => setTab("accept")}
                            className={`w-fit px-5 py-3 font-medium text-sm sm:text-base transition-colors duration-200 focus:outline-none ${
                                tab === "accept"
                                    ? "border-b-2 border-[#282B64] text-[#282B64]"
                                    : "text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
                            }`}
                        >
                            Accept Pengajuan
                        </button>
                    </div>
                    {tab == "daftar" && (
                        <div className="w-full">
                            {quizzes && quizzes.length > 0 ? (
                                <div className="space-y-4">
                                    {quizzes.map((quiz) => (
                                        <button
                                            key={quiz.id}
                                            onClick={() => {
                                                setSelectedId(quiz.id);
                                                setPopup("confirmData");
                                            }}
                                            // href={route("quizzes.exam", quiz.id)}
                                            className="group relative flex flex-col md:flex-row w-full items-start md:items-center justify-between gap-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-[#282B64] cursor-pointer"
                                        >
                                            <div className="space-y-2 flex-1">
                                                <div className="flex gap-5">
                                                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                                        {quiz?.quiz_type ??
                                                            "Kategori Kuis"}
                                                    </span>
                                                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                                        {quiz?.unique_position ??
                                                            "Kategori Kuis"}
                                                    </span>
                                                </div>

                                                <h3 className="text-lg font-bold text-left text-neutral-900 group-hover:text-[#282B64] transition">
                                                    {quiz.title}
                                                </h3>

                                                <p className="text-sm text-left text-neutral-500 line-clamp-1 leading-relaxed">
                                                    {quiz.description}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-neutral-400">
                                                    <div className="flex items-center gap-1.5">
                                                        <HelpCircle className="h-4 w-4 text-[#282B64]" />
                                                        <span>
                                                            {quiz.questions_count ||
                                                                0}{" "}
                                                            Pertanyaan
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="h-4 w-4 text-[#282B64]" />
                                                        <span>
                                                            Waktu:{" "}
                                                            {quiz.quiz_time ||
                                                                "-"}{" "}
                                                            menit
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Award className="h-4 w-4 text-[#282B64]" />
                                                        <span>
                                                            Batas Lulus:{" "}
                                                            {quiz.passing_score ||
                                                                "-"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Tombol Aksi (Edit, Delete, Detail) */}
                                            <div className="flex flex-col h-full items-end gap-3 w-full md:w-auto justify-between pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100">
                                                <span className="flex items-center gap-2 rounded-xl bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-700 transition group-hover:bg-[#282B64] group-hover:text-white">
                                                    <span>
                                                        Lihat Pertanyaan
                                                    </span>
                                                    <ChevronRight className="h-4 w-4" />
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white py-24 text-center">
                                    <ClipboardList className="h-10 w-10 text-neutral-400 mb-2" />
                                    <h3 className="text-lg font-semibold text-neutral-900">
                                        Belum ada kuis ditemukan
                                    </h3>
                                    <p className="text-sm text-neutral-500 mt-1">
                                        Silakan buat kuis baru melalui panel
                                        admin.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    {tab == "accept" && (
                        <div className="w-full">
                            {approvedQuizRequest &&
                            approvedQuizRequest.length > 0 ? (
                                <div className="space-y-4">
                                    {approvedQuizRequest.map((quizDetail) => {
                                        console.log(quizDetail)
                                        const quiz = quizDetail?.quiz_details
                                        return (
                                            <button
                                                key={quizDetail.id}
                                                onClick={() => {
                                                    router.get(route('quizzes.exam', quiz.id), {
                                                        quiz_detail_id: quizDetail.id
                                                    })
                                                }}
                                                // href={route("quizzes.exam", quiz.id)}
                                                className="group relative flex flex-col md:flex-row w-full items-start md:items-center justify-between gap-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-[#282B64] cursor-pointer"
                                            >
                                                <div className="space-y-2 flex-1">
                                                    <div className="flex gap-5">
                                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                                            {quizDetail?.username ?? "Karyawan"}
                                                        </span>
                                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                                            {quizDetail?.requestor_user?.position_name ??
                                                                "Kategori Kuis"}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-lg font-bold text-left text-neutral-900 group-hover:text-[#282B64] transition">
                                                        {quiz.title}
                                                    </h3>

                                                    <p className="text-sm text-left text-neutral-500 line-clamp-1 leading-relaxed">
                                                        {quiz.description}
                                                    </p>

                                                    <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-neutral-400">
                                                        {/* <div className="flex items-center gap-1.5">
                                                            <HelpCircle className="h-4 w-4 text-[#282B64]" />
                                                            <span>
                                                                {quiz.questions_count ||
                                                                    0}{" "}
                                                                Pertanyaan
                                                            </span>
                                                        </div> */}
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="h-4 w-4 text-[#282B64]" />
                                                            <span>
                                                                Waktu:{" "}
                                                                {quiz.quiz_time ||
                                                                    "-"}{" "}
                                                                menit
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <Award className="h-4 w-4 text-[#282B64]" />
                                                            <span>
                                                                Batas Lulus:{" "}
                                                                {quiz.passing_score ||
                                                                    "-"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tombol Aksi (Edit, Delete, Detail) */}
                                                <div className="flex flex-col h-full items-end gap-3 w-full md:w-auto justify-between pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100">
                                                    <span className="flex items-center gap-2 rounded-xl bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-700 transition group-hover:bg-[#282B64] group-hover:text-white">
                                                        <span>
                                                            Lihat Pertanyaan
                                                        </span>
                                                        <ChevronRight className="h-4 w-4" />
                                                    </span>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white py-24 text-center">
                                    <ClipboardList className="h-10 w-10 text-neutral-400 mb-2" />
                                    <h3 className="text-lg font-semibold text-neutral-900">
                                        Belum ada kuis ditemukan
                                    </h3>
                                    <p className="text-sm text-neutral-500 mt-1">
                                        Silakan buat kuis baru melalui panel
                                        admin.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    {/* Content / Daftar Kuis */}
                </div>
            </div>
            {/* Modal Konfirmasi Delete */}
            {popup === "confirmData" && (
                <div
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setPopup("");
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                >
                    <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white shadow-2xl overflow-hidden border border-neutral-100 space-y-6">
                        {/* Icon & Description (Matching Step 2 Layout) */}
                        <div className="flex flex-col items-center space-y-3 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#282B64]/10 text-[#282B64] ring-8 ring-[#282B64]/5">
                                <User className="h-8 w-8" />
                            </div>
                            <div className="space-y-1.5 pt-1">
                                <h3 className="text-xl font-bold text-neutral-900">
                                    Data Diri Peserta
                                </h3>
                                <p className="text-sm leading-relaxed text-neutral-500">
                                    Silakan masukkan nama lengkap Anda untuk
                                    mencatat riwayat pengerjaan kuis.
                                </p>
                            </div>
                        </div>
                        {/* Form Field */}
                        <div className="space-y-2 text-left">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                                Nama Lengkap{" "}
                                <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Nama lengkap karyawan..."
                                className="h-12 w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 text-sm text-neutral-900 transition focus:border-[#282B64] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#282B64]/10"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                onClick={() => setPopup("")}
                                className="flex-1 rounded-2xl border border-neutral-200 py-3 text-center text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
                            >
                                Eeee, nanti dah
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    router.post(
                                        route("quizzes.request"),
                                        {
                                            username: username,
                                            quizId: selectedId,
                                        },
                                        {
                                            onSuccess: () => {
                                                setPopup("");
                                                setSelectedId(null);
                                                toast.success(
                                                    "Berhasil mengajukan berpartisipasi dalam quiz.",
                                                );
                                            },
                                            onError: (errors) => {
                                                toast.error(
                                                    errors.from ??
                                                        Object.values(
                                                            errors,
                                                        )[0] ??
                                                        "Pengajuan gagal dikirim.",
                                                );
                                            },
                                        },
                                    );
                                }}
                                disabled={!username.trim()}
                                className="flex-1 rounded-2xl bg-[#282B64] py-3 text-center text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 transition hover:bg-[#282B64]/90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Ajukan Partisipasi
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modal Konfirmasi Delete */}
            {popup === "deleteQuiz" && (
                <div
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setPopup("");
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                >
                    <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white shadow-2xl overflow-hidden border border-neutral-100 space-y-6">
                        <div className="flex flex-col items-center text-center space-y-3">
                            <div className="h-14 w-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                                <Trash2 className="h-7 w-7" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-neutral-900">
                                    Hapus Kuis Ini?
                                </h3>
                                <p className="text-sm text-neutral-500 leading-relaxed">
                                    Tindakan ini tidak dapat dibatalkan. Semua
                                    pertanyaan dan opsi di dalam kuis ini akan
                                    terhapus permanen.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setPopup("")}
                                className="flex-1 px-5 py-3 rounded-2xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteQuizSubmit}
                                className="flex-1 px-5 py-3 rounded-2xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition shadow-lg shadow-rose-600/20"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
