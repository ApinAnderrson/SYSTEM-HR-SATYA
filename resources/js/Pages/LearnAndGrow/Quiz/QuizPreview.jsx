import React, { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    Clock,
    HelpCircle,
    ArrowLeft,
    CheckCircle2,
    ClipboardList,
    Award,
    History,
    CheckCircle,
    XCircle,
    Calendar,
    Plus,
    X,
    Trash2,
    Edit,
    Trash,
    TicketSlash,
    User,
    Cross,
    XCircleIcon,
} from "lucide-react";
import { toast } from "sonner";

export default function QuizDetails({
    auth,
    quiz,
    quizQuestion = [],
    questionOption = [],
    quizzesHistory,
    quizzesEntry,
}) {
    const [activeTab, setActiveTab] = useState("questions");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [deletingQuestion, setDeletingQuestion] = useState(null);

    const {
        data,
        setData,
        post,
        put,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        quiz_id: quiz.id,
        quiz_question: "",
        point: "",
        options: [
            { option_text: "", is_correct: true },
            { option_text: "", is_correct: false },
        ],
    });

    // ==========================================
    // OPEN ADD MODAL
    // ==========================================
    const handleAddQuestion = () => {
        setEditingQuestion(null);
        reset();
        clearErrors();
        setIsAddModalOpen(true);
    };


    const dataObject = JSON.parse(quizzesHistory.answer);

    // const dataArray = Object.entries(dataObject).map(([questionId, optionId]) => ({
    //     question_id: Number(questionId),
    //     option_id: optionId
    // }))

    // console.log(dataObject);

    // ==========================================
    // OPEN EDIT MODAL
    // ==========================================
    const handleEditQuestion = (question) => {
        const options = questionOption
            .filter(
                (option) =>
                    Number(option.quiz_question_id) === Number(question.id),
            )
            .map((option) => ({
                id: option.id,
                option_text: option.option ?? "",
                is_correct: Number(option.is_true) === 1,
            }));

        setEditingQuestion(question);
        clearErrors();

        setData({
            quiz_id: quiz.id,
            quiz_question: question.quiz_question ?? "",
            point: String(question.point ?? ""),
            options:
                options.length >= 2
                    ? options
                    : [
                          { option_text: "", is_correct: true },
                          { option_text: "", is_correct: false },
                      ],
        });

        setIsAddModalOpen(true);
    };

    // ==========================================
    // CLOSE MODAL
    // ==========================================
    const handleCloseModal = () => {
        if (processing) return;

        setIsAddModalOpen(false);
        setEditingQuestion(null);
        reset();
        clearErrors();
    };

    // console.log(editingQuestion)

    // ==========================================
    // ADD OPTION
    // ==========================================
    const handleAddOption = () => {
        setData("options", [
            ...data.options,
            { option_text: "", is_correct: false },
        ]);
    };

    // ==========================================
    // REMOVE OPTION
    // ==========================================
    const handleRemoveOption = (index) => {
        if (data.options.length <= 2) return;

        const removedCorrect = data.options[index].is_correct;

        let newOptions = data.options.filter((_, i) => i !== index);

        if (removedCorrect && !newOptions.some((option) => option.is_correct)) {
            newOptions = newOptions.map((option, i) => ({
                ...option,
                is_correct: i === 0,
            }));
        }

        setData("options", newOptions);
    };

    // ==========================================
    // SELECT CORRECT OPTION
    // ==========================================
    const handleSetCorrectOption = (index) => {
        setData(
            "options",
            data.options.map((option, i) => ({
                ...option,
                is_correct: i === index,
            })),
        );
    };

    // ==========================================
    // SUBMIT ADD / EDIT
    // ==========================================
    const handleSubmitQuestion = (e) => {
        e.preventDefault();

        if (
            data.options.length < 2 ||
            data.options.some((option) => !option.option_text.trim())
        ) {
            toast.error("Isi semua pilihan jawaban terlebih dahulu.");
            return;
        }

        if (!data.options.some((option) => option.is_correct)) {
            toast.error("Pilih satu kunci jawaban yang benar.");
            return;
        }

        const callbacks = {
            onSuccess: () => {
                setIsAddModalOpen(false);
                setEditingQuestion(null);
                reset();
                clearErrors();

                toast.success(
                    editingQuestion
                        ? "Pertanyaan berhasil diperbarui."
                        : "Pertanyaan berhasil ditambahkan.",
                );
            },
            onError: () => {
                toast.error(
                    "Gagal menyimpan pertanyaan. Periksa kembali data.",
                );
            },
        };

        if (editingQuestion) {
            put(
                route("quizzes.questions.update", {
                    quiz: editingQuestion.id,
                }),
                callbacks,
            );
        } else {
            post(route("quizzes.questions.store", quiz.id), callbacks);
        }
    };

    // ==========================================
    // DELETE QUESTION
    // ==========================================
    const handleDeleteQuestion = () => {
        if (!deletingQuestion) return;

        destroy(
            route("quizzes.questions.destroy", {
                quiz: deletingQuestion.id,
            }),
            {
                onSuccess: () => {
                    setDeletingQuestion(null);
                    toast.success("Pertanyaan berhasil dihapus.");
                },
                onError: () => {
                    toast.error("Gagal menghapus pertanyaan.");
                },
            },
        );
    };

    const pageTitle = quiz?.title
        ? `${quiz.title} - Learn & Grow`
        : "Detail Kuis - Learn & Grow";

    return (
        <AuthenticatedLayout user={auth?.user}>
            <Head title={pageTitle} />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6 py-4">
                    {/* BACK BUTTON */}
                    <div className="flex items-center justify-between">
                        <Link
                            href={route("quizzes.details", {quiz: quiz.id})}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 transition hover:text-[#282B64]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke Kuis
                        </Link>
                    </div>

                    {/* QUIZ HEADER */}
                    <div className="relative overflow-hidden rounded-3xl bg-[#282B64] p-8 text-white shadow-xl shadow-[#282B64]/10 sm:p-10">
                        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />

                        <div className="relative space-y-4">
                            <div className="flex gap-5">
                                <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F0C653] backdrop-blur">
                                    {quiz?.quiz_type || "Kategori Kuis"}
                                </span>
                                <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F0C653] backdrop-blur">
                                    {quiz?.unique_position || "All"}
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                {quiz?.title || "Judul Kuis"}
                            </h1>

                            <p className="max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                                {quiz?.description ||
                                    "Deskripsi kuis belum tersedia."}
                            </p>

                            <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-4 text-xs font-medium text-white/70">
                                <div className="flex items-center gap-2">
                                    <HelpCircle className="h-4 w-4 text-[#F0C653]" />
                                    <span>
                                        {quizQuestion.length} Pertanyaan
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-[#F0C653]" />
                                    <span>
                                        Durasi: {quiz?.quiz_time || "-"} Menit
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Award className="h-4 w-4 text-[#F0C653]" />
                                    <span>
                                        Batas Lulus:{" "}
                                        {quiz?.passing_score || "-"} Poin
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* TABS */}
                    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
                        <div className="flex flex-col items-stretch justify-between border-b border-neutral-200 sm:flex-row sm:items-center">
                            <div className="flex w-full sm:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("questions")}
                                    className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-6 py-4 text-center text-sm font-semibold transition sm:flex-none ${
                                        activeTab === "questions"
                                            ? "border-[#282B64] bg-neutral-50/50 text-[#282B64]"
                                            : "border-transparent text-neutral-500 hover:text-neutral-800"
                                    }`}
                                >
                                    <HelpCircle className="h-4 w-4" />
                                    Question Preview ({quizQuestion.length})
                                </button>
                            </div>
                        </div>

                        {/* TAB CONTENT */}
                        <div className="p-6 sm:p-8">
                            {activeTab === "questions" && (
                                <div className="space-y-4">
                                    {quizQuestion.length > 0 ? (
                                        quizQuestion.map((question, index) => {
                                            const options =
                                                questionOption.filter(
                                                    (option) =>
                                                        Number(
                                                            option.quiz_question_id,
                                                        ) ===
                                                        Number(question.id),
                                                );

                                            return (
                                                <div
                                                    key={question.id}
                                                    className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50/50 p-5 transition"
                                                >
                                                    <div className="flex justify-between gap-4">
                                                        <div className="flex items-start gap-3">
                                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#282B64]/10 text-xs font-bold text-[#282B64]">
                                                                {index + 1}
                                                            </span>

                                                            <span className="text-sm font-semibold text-neutral-900 sm:text-base">
                                                                {
                                                                    question.quiz_question
                                                                }
                                                            </span>
                                                        </div>

                                                        <span className="shrink-0 font-bold text-neutral-500">
                                                            {question.point}{" "}
                                                            Poin
                                                        </span>
                                                    </div>

                                                    {/* OPTIONS */}
                                                    <div className="space-y-2 border-t border-neutral-200/80 px-2 pt-2">
                                                        <p className="pt-1 text-xs font-medium uppercase tracking-wider text-neutral-400">
                                                            Pilihan Jawaban:
                                                        </p>

                                                        {options.map(
                                                            (option) => {
                                                                const isCorrect =
                                                                    Number(
                                                                        option.is_true,
                                                                    ) === 1;
                                                                
                                                                const selectedOption = dataObject[question.id];

                                                                // const isSelectedCorrect = 

                                                                if(isCorrect){
                                                                    return (
                                                                        <div
                                                                            key={
                                                                                option.id
                                                                            }
                                                                            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                                                                                isCorrect
                                                                                    ? "border-emerald-200 bg-emerald-50 font-medium text-emerald-900"
                                                                                    : "border-neutral-200 bg-white text-neutral-600"
                                                                            }`}
                                                                        >
                                                                            <span>
                                                                                {
                                                                                    option.option
                                                                                }
                                                                            </span>

                                                                            {isCorrect && (
                                                                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-200 px-3 py-1 text-xs font-bold text-emerald-900">
                                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                                    Kunci
                                                                                    Jawaban
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                } else {
                                                                    return (
                                                                        <div
                                                                            key={
                                                                                option.id
                                                                            }
                                                                            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                                                                                Number(option.id) === Number(selectedOption)
                                                                                    ? "border-red-200 bg-red-50 font-medium text-red-900"
                                                                                    : "border-neutral-200 bg-white text-neutral-600"
                                                                            }`}
                                                                        >
                                                                            <span>
                                                                                {
                                                                                    option.option
                                                                                }
                                                                            </span>

                                                                            {(Number(option.id) === Number(selectedOption)) && (
                                                                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-200 px-3 py-1 text-xs font-bold text-red-900">
                                                                                    <XCircleIcon className="h-3.5 w-3.5" />
                                                                                    Jawaban Salah
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                }
                                                            },
                                                        )}
                                                    </div>

                                                    {/* EDIT / DELETE */}
                                                    <div className="flex justify-end gap-3 px-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEditQuestion(
                                                                    question,
                                                                )
                                                            }
                                                            className="rounded-lg bg-neutral-100 p-2 transition hover:bg-blue-100"
                                                            title="Edit pertanyaan"
                                                        >
                                                            <Edit className="h-5 w-5 text-neutral-500" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setDeletingQuestion(
                                                                    question,
                                                                )
                                                            }
                                                            className="rounded-lg bg-neutral-100 p-2 transition hover:bg-rose-100"
                                                            title="Hapus pertanyaan"
                                                        >
                                                            <Trash className="h-5 w-5 text-neutral-500" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-12 text-center">
                                            <ClipboardList className="mb-2 h-10 w-10 text-neutral-400" />

                                            <p className="mb-4 text-sm text-neutral-500">
                                                Belum ada pertanyaan pada kuis
                                                ini.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={handleAddQuestion}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#282B64] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#282B64]/90"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Tambah Pertanyaan Pertama
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </AuthenticatedLayout>
    );
}

// import React, { useState, useEffect } from "react";
// import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
// import { Head, router } from "@inertiajs/react";
// import {
//     Clock,
//     ChevronLeft,
//     ChevronRight,
//     CheckCircle2,
//     HelpCircle,
//     Send,
//     AlertCircle,
// } from "lucide-react";

// export default function QuizExam({ auth, quiz, quizQuestion, questionOption }) {
//     const [currentIndex, setCurrentIndex] = useState(0);
//     const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionId: optionId }
//     const [timeLeft, setTimeLeft] = useState((quiz?.quiz_time || 10) * 60); // Konversi menit ke detik

//     // Timer mundur sederhana
//     // useEffect(() => {
//     //     if (timeLeft <= 0) {
//     //         handleSubmitQuiz(); // Otomatis submit jika waktu habis
//     //         return;
//     //     }
//     //     const timer = setInterval(() => {
//     //         setTimeLeft((prev) => prev - 1);
//     //     }, 1000);
//     //     return () => clearInterval(timer);
//     // }, [timeLeft]);

//     // Format detik ke MM:SS
//     const formatTime = (seconds) => {
//         const mins = Math.floor(seconds / 60);
//         const secs = seconds % 60;
//         return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
//     };

//     // Pertanyaan aktif saat ini
//     const currentQuestion = quizQuestion[currentIndex];
//     const currentOptions = questionOption?.filter(
//         (opt) => opt.quiz_question_id === currentQuestion?.id,
//     );

//     // Handler memilih opsi jawaban
//     const handleSelectOption = (questionId, optionId) => {
//         setSelectedAnswers((prev) => ({
//             ...prev,
//             [questionId]: optionId,
//         }));
//     };

//     // Navigasi soal
//     const handleNext = () => {
//         if (currentIndex < quizQuestion.length - 1) {
//             setCurrentIndex(currentIndex + 1);
//         }
//     };

//     const handlePrev = () => {
//         if (currentIndex > 0) {
//             setCurrentIndex(currentIndex - 1);
//         }
//     };

//     // Submit Ujian
//     const handleSubmitQuiz = () => {
//         if (confirm("Apakah Anda yakin ingin mengumpulkan jawaban kuis ini?")) {
//             router.post(
//                 route("quizzes.submit", quiz.id),
//                 {
//                     answers: selectedAnswers,
//                 },
//                 {
//                     onSuccess: () => {
//                         // Redirect atau aksi setelah sukses submit
//                     },
//                 },
//             );
//         }
//     };

//     if (!quizQuestion || quizQuestion.length === 0) {
//         return (
//             <AuthenticatedLayout user={auth?.user}>
//                 <div className="min-h-screen flex items-center justify-center p-6">
//                     <div className="text-center space-y-3">
//                         <AlertCircle className="mx-auto h-12 w-12 text-amber-500" />
//                         <h2 className="text-xl font-bold text-neutral-800">
//                             Soal Belum Tersedia
//                         </h2>
//                         <p className="text-sm text-neutral-500">
//                             Kuis ini belum memiliki pertanyaan.
//                         </p>
//                     </div>
//                 </div>
//             </AuthenticatedLayout>
//         );
//     }

//     return (
//         <AuthenticatedLayout user={auth?.user}>
//             <Head title={`Ujian: ${quiz?.title || "Kuis"}`} />

//             <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 max-w-xl mx-auto space-y-6">
//                 {/* Header Ujian & Timer */}
//                 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
//                     <div>
//                         <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#282B64]/10 text-[#282B64]">
//                             {quiz?.category || "Ujian Kuis"}
//                         </span>
//                         <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 mt-1">
//                             {quiz?.title}
//                         </h1>
//                     </div>

//                     <div className="flex items-center gap-3 bg-neutral-50 border border-neutral-200 px-4 py-2.5 rounded-2xl">
//                         <Clock className="h-5 w-5 text-rose-500 animate-pulse" />
//                         <div className="text-right">
//                             <p className="text-[10px] uppercase font-bold text-neutral-400">
//                                 Sisa Waktu
//                             </p>
//                             <p className="text-base font-mono font-bold text-neutral-800">
//                                 {formatTime(timeLeft)}
//                             </p>
//                         </div>
//                     </div>
//                 </div>

//                 <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
//                     {/* Kotak Soal Utama (Kiri) */}
//                     <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200 shadow-sm space-y-6 flex flex-col justify-between">
//                         <div className="space-y-6">
//                             {/* Nomor & Poin */}
//                             <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
//                                 <span className="text-sm font-bold text-[#282B64]">
//                                     Pertanyaan {currentIndex + 1} dari{" "}
//                                     {quizQuestion.length}
//                                 </span>
//                                 <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
//                                     Poin: {currentQuestion.point}
//                                 </span>
//                             </div>

//                             {/* Teks Soal */}
//                             <h3 className="text-base sm:text-lg font-semibold text-neutral-900 leading-relaxed">
//                                 {currentQuestion.quiz_question}
//                             </h3>

//                             {/* Pilihan Opsi Jawaban */}
//                             <div className="space-y-3 pt-2">
//                                 {currentOptions.map((option) => {
//                                     const isSelected =
//                                         selectedAnswers[currentQuestion.id] ===
//                                         option.id;
//                                     return (
//                                         <button
//                                             type="button"
//                                             key={option.id}
//                                             onClick={() =>
//                                                 handleSelectOption(
//                                                     currentQuestion.id,
//                                                     option.id,
//                                                 )
//                                             }
//                                             className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between ${
//                                                 isSelected
//                                                     ? "bg-[#282B64]/5 border-[#282B64] text-[#282B64] font-medium shadow-sm"
//                                                     : "bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100"
//                                             }`}
//                                         >
//                                             <span className="text-sm">
//                                                 {option.option}
//                                             </span>
//                                             <div
//                                                 className={`h-5 w-5 rounded-full border flex items-center justify-center ${
//                                                     isSelected
//                                                         ? "border-[#282B64] bg-[#282B64] text-white"
//                                                         : "border-neutral-300"
//                                                 }`}
//                                             >
//                                                 {isSelected && (
//                                                     <div className="h-2 w-2 rounded-full bg-white" />
//                                                 )}
//                                             </div>
//                                         </button>
//                                     );
//                                 })}
//                             </div>
//                         </div>

//                         {/* Tombol Navigasi Sebelumnya / Selanjutnya */}
//                         <div className="flex items-center justify-between pt-6 border-t border-neutral-100 mt-8">
//                             <button
//                                 type="button"
//                                 onClick={handlePrev}
//                                 disabled={currentIndex === 0}
//                                 className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
//                             >
//                                 <ChevronLeft className="h-4 w-4" />
//                                 Sebelumnya
//                             </button>

//                             {currentIndex < quizQuestion.length - 1 ? (
//                                 <button
//                                     type="button"
//                                     onClick={handleNext}
//                                     className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#282B64] text-white text-sm font-semibold hover:bg-[#282B64]/90 transition shadow-md"
//                                 >
//                                     Selanjutnya
//                                     <ChevronRight className="h-4 w-4" />
//                                 </button>
//                             ) : (
//                                 <button
//                                     type="button"
//                                     onClick={handleSubmitQuiz}
//                                     className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20"
//                                 >
//                                     <Send className="h-4 w-4" />
//                                     Kumpulkan Kuis
//                                 </button>
//                             )}
//                         </div>
//                     </div>

//                     {/* Sidebar Navigasi Nomor Soal (Kanan) */}
//                     <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-4 h-fit">
//                         <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
//                             Navigasi Soal
//                         </h4>
//                         <div className="grid grid-cols-5 gap-2">
//                             {quizQuestion.map((q, idx) => {
//                                 const isAnswered =
//                                     selectedAnswers[q.id] !== undefined;
//                                 const isCurrent = currentIndex === idx;

//                                 return (
//                                     <button
//                                         key={q.id}
//                                         type="button"
//                                         onClick={() => setCurrentIndex(idx)}
//                                         className={`h-10 rounded-xl text-xs font-bold transition flex items-center justify-center border ${
//                                             isCurrent
//                                                 ? "border-[#282B64] bg-[#282B64] text-white shadow-sm"
//                                                 : isAnswered
//                                                   ? "bg-emerald-50 border-emerald-300 text-emerald-800"
//                                                   : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
//                                         }`}
//                                     >
//                                         {idx + 1}
//                                     </button>
//                                 );
//                             })}
//                         </div>

//                         <div className="pt-4 border-t border-neutral-100 space-y-2 text-xs text-neutral-500">
//                             <div className="flex items-center gap-2">
//                                 <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-300" />
//                                 <span>Sudah dijawab</span>
//                             </div>
//                             <div className="flex items-center gap-2">
//                                 <div className="h-3 w-3 rounded bg-neutral-50 border border-neutral-200" />
//                                 <span>Belum dijawab</span>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </AuthenticatedLayout>
//     );
// }
