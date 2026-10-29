import React, { useEffect, useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import {
    Clock,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    Send,
    AlertCircle,
    AlertTriangle,
    Router,
    User,
} from "lucide-react";
import { toast } from "sonner";

export default function QuizExamTemplate({ auth, quiz, quizQuestion, questionOption }) {

    const [timeLeft, setTimeLeft] = useState(0)
    const [selectedAnswers, setSelectedAnswers] = useState({})
    const [currentIndex, setCurrentIndex] = useState(0)

    const [popup, setPopup] = useState('maximize')

    const [activeTab, setActiveTab] = useState('userInformation')

    const [username, setUsername] = useState('')

    useEffect(() => {
        if(timeLeft === 0){
            // SUBMIT FORM 
        } 

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1)
        }, 1000);

        return () => clearInterval(timer)
    }, [timeLeft])

    const formatTime = (second) => {
        const mins = Math.floor(second/60);
        const secs = second % 60;

        return `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
    }

    const currentQuestion = quizQuestion[currentIndex];
    const currentOptions = questionOption.filter(
        (opt) => opt.quiz_question_id === currentQuestion?.id
    )

    const handleSelectOption = (questionId, optionId) => {
        setSelectedAnswers((prev) => ({
            ...prev,
            [questionId]: optionId,
        }))
    }

    const handleNext = () => {
        if(currentIndex < quizQuestion.length - 1){
            setCurrentIndex(currentIndex + 1);
        }
    }

    const handlePrev = () => {
        if(currentIndex > 0){
            setCurrentIndex(currentIndex - 1);
        }
    }

    const handleSubmitQuiz = () => {

        setPopup('')
        router.post(
                route("quizzes.submit", quiz.id),
                {
                    selectedAnswers,
                    username
                },
                {
                    onSuccess: () => {
                        // Redirect atau aksi setelah sukses submit
                        toast.success('Horay! Sudah berhasil submit.')
                        document.exitFullscreen();
                    },
                },
            );
    }

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                console.error(
                    `Error attempting to enable fullscreen: ${err.message}`,
                );
            });
            setPopup('')
            setTimeLeft((quiz.quiz_time || 10) * 60);
            router.post(route('quizzes.entry', { id: quiz.id }), {
                username: username
            })
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    // console.log(selectedAnswers, quizQuestion.length - 1);

    return (
        <>
            <Head title="Ujian Kuis - Template" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto space-y-6">
                {/* Header Ujian & Timer */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
                    <div>
                        <div className="flex gap-5">
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                {quiz?.quiz_type ?? "Kategori Kuis"}
                            </span>
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
                                {quiz?.unique_position ?? "Kategori Kuis"}
                            </span>
                        </div>

                        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 mt-1">
                            {quiz?.title ?? "Judul Kuis Anda"}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3 bg-neutral-50 border border-neutral-200 px-4 py-2.5 rounded-2xl">
                        <Clock className="h-5 w-5 text-rose-500 animate-pulse" />
                        <div className="text-right">
                            <p className="text-[10px] uppercase font-bold text-neutral-400">
                                Sisa Waktu
                            </p>
                            <p
                                className={`text-base font-mono font-bold ${timeLeft <= 300 ? "text-red-500" : "text-neutral-800"}`}
                            >
                                {formatTime(timeLeft)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Kotak Soal Utama (Kiri) */}
                    <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200 shadow-sm space-y-6 flex flex-col justify-between">
                        <div className="space-y-6">
                            {/* Nomor & Poin */}
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                                <span className="text-sm font-bold text-[#282B64]">
                                    Pertanyaan {currentIndex + 1} dari{" "}
                                    {quizQuestion.length}
                                </span>
                                <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                                    Poin: {currentQuestion.point}
                                </span>
                            </div>

                            {/* Teks Soal */}
                            <h3 className="text-base sm:text-lg font-semibold text-neutral-900 leading-relaxed">
                                {currentQuestion.quiz_question}
                            </h3>

                            {/* Pilihan Opsi Jawaban */}
                            <div className="space-y-3 pt-2">
                                {currentOptions.map((option) => {
                                    const isSelected =
                                        selectedAnswers[currentQuestion.id] ===
                                        option.id;
                                    return (
                                        <button
                                            type="but"
                                            key={option.id}
                                            onClick={() =>
                                                handleSelectOption(
                                                    currentQuestion.id,
                                                    option.id,
                                                )
                                            }
                                            className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between ${
                                                isSelected
                                                    ? "bg-[#282B64]/5 border-[#282B64] text-[#282B64] font-medium shadow-sm"
                                                    : "bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                                            }`}
                                        >
                                            <span className="text-sm">
                                                {option.option}
                                            </span>
                                            <div
                                                className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                                                    isSelected
                                                        ? "border-[#282B64] bg-[#282B64] text-white"
                                                        : "border-neutral-300"
                                                }`}
                                            >
                                                {isSelected && (
                                                    <div className="h-2 w-2 rounded-full bg-white" />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Tombol Navigasi Sebelumnya / Selanjutnya */}
                        <div className="flex items-center justify-between pt-6 border-t border-neutral-100 mt-8">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={currentIndex === 0}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Sebelumnya
                            </button>

                            {currentIndex < quizQuestion.length - 1 ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#282B64] text-white text-sm font-semibold hover:bg-[#282B64]/90 transition shadow-md"
                                >
                                    Selanjutnya
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        // console.log(Object.keys(selectedAnswers).length, quizQuestion.length)
                                        if (
                                            Object.keys(selectedAnswers)
                                                .length === quizQuestion.length
                                        ) {
                                            setPopup("submitConfirmation");
                                        } else {
                                            toast.error(
                                                "Selesaikan semua soal yang ada terlebih dahulu..",
                                            );
                                        }
                                    }}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20"
                                >
                                    <Send className="h-4 w-4" />
                                    Kumpulkan Kuis
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Navigasi Nomor Soal (Kanan) */}
                    <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-4 h-fit">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                            Navigasi Soal
                        </h4>
                        <div className="grid grid-cols-5 gap-2">
                            {quizQuestion.map((q, i) => {
                                const isAnswered =
                                    selectedAnswers[q.id] !== undefined;
                                const isCurrent = currentIndex === i;

                                return (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => setCurrentIndex(i)}
                                        className={`h-10 rounded-xl text-xs font-bold transition flex items-center justify-center border ${
                                            isCurrent
                                                ? "border-[#282B64] bg-[#282B64] text-white shadow-sm"
                                                : isAnswered
                                                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                                  : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                                        }`}
                                    >
                                        {i + 1}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pt-4 border-t border-neutral-100 space-y-2 text-xs text-neutral-500">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-300" />
                                <span>Sudah dijawab</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded bg-neutral-50 border border-neutral-200" />
                                <span>Belum dijawab</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {popup === "submitConfirmation" && (
                <div
                    onClick={(e) => {
                        // Menutup modal jika klik di luar area card (backdrop)
                        if (e.target === e.currentTarget) {
                            setPopup("");
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 animate-fade-in"
                >
                    <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white shadow-2xl overflow-hidden border border-neutral-100 space-y-6">
                        {/* Header / Ikon Peringatan */}
                        <div className="flex flex-col items-center text-center space-y-3">
                            <div className="h-14 w-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                                <AlertTriangle className="h-7 w-7" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-neutral-900">
                                    Kumpulkan Jawaban Kuis?
                                </h3>
                                <p className="text-sm text-neutral-500 leading-relaxed">
                                    Pastikan semua pertanyaan telah dijawab
                                    dengan teliti. Setelah dikumpulkan, Anda
                                    tidak dapat mengubah jawaban lagi.
                                </p>
                            </div>
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setPopup("")}
                                className="flex-1 px-5 py-3 rounded-2xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
                            >
                                Periksa Lagi
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmitQuiz}
                                className="flex-1 px-5 py-3 rounded-2xl bg-[#282B64] text-white text-sm font-semibold hover:bg-[#282B64]/95 transition shadow-lg shadow-[#282B64]/20"
                            >
                                Ya, Kumpulkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {popup === "maximize" && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md animate-fade-in">
                    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-neutral-100 bg-white p-6 shadow-2xl transition-all sm:p-8">
                        {/* STEP 1: USER INFORMATION */}
                        {activeTab === "userInformation" && (
                            <div className="space-y-6">
                                {/* Step Indicator */}
                                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                                        Informasi Peserta
                                    </span>
                                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-600">
                                        Langkah 1 dari 2
                                    </span>
                                </div>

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
                                            Silakan masukkan nama lengkap Anda
                                            untuk mencatat riwayat pengerjaan
                                            kuis.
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
                                        onChange={(e) =>
                                            setUsername(e.target.value)
                                        }
                                        placeholder="Nama lengkap karyawan..."
                                        className="h-12 w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 text-sm text-neutral-900 transition focus:border-[#282B64] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#282B64]/10"
                                    />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-3 pt-2">
                                    <Link
                                        href="/kuis"
                                        className="flex-1 rounded-2xl border border-neutral-200 py-3 text-center text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
                                    >
                                        Eeee, nanti dah
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!username.trim()) return;
                                            setActiveTab("startExam");
                                        }}
                                        disabled={!username.trim()}
                                        className="flex-1 rounded-2xl bg-[#282B64] py-3 text-center text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 transition hover:bg-[#282B64]/90 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Lanjut
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: CONFIRMATION PROMPT */}
                        {activeTab === "startExam" && (
                            <div className="space-y-6">
                                {/* Step Indicator */}
                                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                                        Konfirmasi Ujian
                                    </span>
                                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-600">
                                        Langkah 2 dari 2
                                    </span>
                                </div>

                                {/* Icon & Description */}
                                <div className="flex flex-col items-center space-y-3 text-center">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
                                        <AlertTriangle className="h-8 w-8" />
                                    </div>
                                    <div className="space-y-1.5 pt-1">
                                        <h3 className="text-xl font-bold text-neutral-900">
                                            Yakin Ingin Mengikuti Kuis?
                                        </h3>
                                        <p className="text-sm leading-relaxed text-neutral-500">
                                            Pastikan anda sudah belajar dengan
                                            baik dan benar, memahami materi dan
                                            sudah siap secara mental dan
                                            jasmani.
                                        </p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTab("userInformation")
                                        }
                                        className="flex-1 rounded-2xl border border-neutral-200 py-3 text-center text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
                                    >
                                        Kembali
                                    </button>
                                    <button
                                        type="button"
                                        onClick={toggleFullScreen}
                                        className="flex-1 rounded-2xl bg-[#282B64] py-3 text-center text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 transition hover:bg-[#282B64]/95"
                                    >
                                        Ya, Gaskan
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
