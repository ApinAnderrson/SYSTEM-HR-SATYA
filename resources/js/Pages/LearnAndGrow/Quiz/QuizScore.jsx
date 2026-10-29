import React, { useEffect, useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { motion } from "framer-motion";
import {
    Trophy,
    Award,
    AlertCircle,
    RotateCcw,
    Home,
    CheckCircle2,
    User,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function QuizScore({ auth, quiz, username, score }) {
    const [displayedScore, setDisplayedScore] = useState(0);

    // Kriteria Kelulusan (Bisa disesuaikan, misal passing grade = 70)
    const passingGrade = quiz?.passing_score ?? 70;
    const isPassed = score >= passingGrade;

    useEffect(() => {
        // Efek Confetti jika lulus
        if (isPassed) {
            confetti({
                particleCount: 120,
                spread: 80,
                origin: { y: 0.6 },
            });
        }

        // Animasi angka skor berhitung (Count-up)
        let start = 0;
        const target = Math.min(100, Math.max(0, score || 0));
        const duration = 1200; // 1.2 detik
        const stepTime =
            target > 0 ? Math.abs(Math.floor(duration / target)) : 10;

        const timer = setInterval(() => {
            start += 1;
            setDisplayedScore(start);
            if (start >= target) {
                setDisplayedScore(target);
                clearInterval(timer);
            }
        }, stepTime);

        return () => clearInterval(timer);
    }, [score, isPassed]);

    return (
        <>
            <Head title={`Hasil Kuis - ${quiz?.title ?? "Ujian"}`} />

            <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="w-full max-w-lg bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200 shadow-xl text-center space-y-6"
                >
                    {/* Badge Icon Peringkat / Status */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                            delay: 0.2,
                            type: "spring",
                            stiffness: 200,
                        }}
                        className={`mx-auto h-20 w-20 rounded-3xl flex items-center justify-center border-4 shadow-inner ${
                            isPassed
                                ? "bg-amber-50 text-amber-500 border-amber-100"
                                : "bg-rose-50 text-rose-500 border-rose-100"
                        }`}
                    >
                        {isPassed ? (
                            <Trophy className="h-10 w-10 animate-bounce" />
                        ) : (
                            <AlertCircle className="h-10 w-10 animate-pulse" />
                        )}
                    </motion.div>

                    {/* Informasi Peserta & Status */}
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold">
                            <User className="h-3.5 w-3.5 text-neutral-400" />
                            <span>{username}</span>
                        </div>

                        <h1 className="text-2xl font-extrabold text-neutral-900">
                            {isPassed
                                ? "Selamat! Anda Lulus"
                                : "Belum Belum Lulus"}
                        </h1>
                        <p className="text-sm text-neutral-500 max-w-xs mx-auto leading-relaxed">
                            {isPassed
                                ? `Luar biasa! Anda berhasil menyelesaikan kuis ${quiz?.title ?? ""}.`
                                : `Jangan patah semangat! Tingkatkan pemahaman materi lalu coba lagi.`}
                        </p>
                    </div>

                    {/* Card Skor Utama */}
                    <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-2xl space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                            Skor Akhir Anda
                        </span>
                        <div
                            className={`text-6xl font-black font-mono ${
                                isPassed ? "text-[#282B64]" : "text-rose-600"
                            }`}
                        >
                            {displayedScore}
                            <span className="text-xl text-neutral-400 font-sans font-semibold">
                                /100
                            </span>
                        </div>
                        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-neutral-500">
                            <span>Batas Kelulusan:</span>
                            <span className="font-bold text-neutral-700">
                                {passingGrade} Poin
                            </span>
                        </div>
                    </div>

                    {/* Detail Informasi Kuis */}
                    <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                                Modul / Kuis
                            </span>
                            <p className="text-xs font-bold text-neutral-800 truncate">
                                {quiz?.title ?? "Kuis Interaktif"}
                            </p>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                                Status Kelulusan
                            </span>
                            <p
                                className={`text-xs font-bold flex items-center gap-1 ${
                                    isPassed
                                        ? "text-emerald-600"
                                        : "text-rose-600"
                                }`}
                            >
                                {isPassed ? (
                                    <>
                                        <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                                        Lulus
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle className="h-3.5 w-3.5" />{" "}
                                        Tidak Lulus
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Tombol Aksi */}
                    <div className="flex items-center gap-3 pt-4 border-t border-neutral-100">
                        <Link
                            href={route("quizzes.list")}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
                        >
                            <Home className="h-4 w-4" />
                            Daftar Kuis
                        </Link>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
