import React, { useState, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    ChevronRight,
    ClipboardList,
    Filter,
    Plus,
    Search,
    Clock,
    HelpCircle,
    ArrowRight,
    ArrowLeft,
    CheckCircle2,
    BookOpen,
    Award,
    FileText,
    X,
    Astroid,
    Delete,
    Edit,
    Trash,
    Trash2,
} from "lucide-react";
import { DropdownString } from "@/Components/reusable/Dropdown";
import { toast } from "sonner";

// --- MOCK QUIZ DATA WITH QUESTIONS ---
const mockQuizzes = {
    data: [
        {
            id: 1,
            title: "Kuis Pemahaman Modul & K3 Perusahaan",
            description:
                "Uji sejauh mana pemahaman Anda mengenai prosedur keselamatan kerja, SOP, dan kebijakan keselamatan di area pabrik.",
            category: "Kepatuhan",
            total_questions: 3,
            duration: "15 Menit",
            status: "Belum Dikerjakan",
            score: null,
            created_at: "2026-06-01T00:00:00.000000Z",
            questions: [
                {
                    id: 101,
                    question:
                        "Apa tindakan pertama yang harus dilakukan jika terjadi keadaan darurat kebakaran?",
                    options: [
                        "Menyelamatkan barang pribadi",
                        "Menekan alarm kebakaran terdekat dan evakuasi",
                        "Mencoba memadamkan api besar sendirian",
                        "Menunggu instruksi tanpa bergerak",
                    ],
                    correct: 1,
                },
                {
                    id: 102,
                    question:
                        "Kapan Alat Pelindung Diri (APD) wajib digunakan di area produksi?",
                    options: [
                        "Hanya saat inspeksi manajemen",
                        "Hanya shift pagi",
                        "Setiap saat selama berada di area produksi",
                        "Jika merasa kurang nyaman",
                    ],
                    correct: 2,
                },
                {
                    id: 103,
                    question:
                        "Di mana Anda dapat mengakses dokumen SOP terbaru perusahaan?",
                    options: [
                        "Melalui Document Library di portal internal",
                        "Bertanya di grup WhatsApp pribadi",
                        "Mencetak arsip lama tahun lalu",
                        "Meminta rekan kerja secara lisan",
                    ],
                    correct: 0,
                },
            ],
        },
        {
            id: 2,
            title: "Evaluasi Core Values & Company Profile 2026",
            description:
                "Kuis pengenalan nilai-nilai inti perusahaan dan visi misi strategis tahun 2026.",
            category: "Onboarding",
            total_questions: 2,
            duration: "10 Menit",
            status: "Selesai",
            score: 100,
            created_at: "2026-06-03T00:00:00.000000Z",
            questions: [
                {
                    id: 201,
                    question:
                        "Apa nilai inti utama dalam budaya kerja perusahaan kita?",
                    options: [
                        "Integritas, Kolaborasi, Inovasi",
                        "Kecepatan tanpa perencanaan",
                        "Kompetisi antar individu",
                        "Profit di atas segalanya",
                    ],
                    correct: 0,
                },
                {
                    id: 202,
                    question:
                        "Siapa penanggung jawab utama integrasi nilai perusahaan?",
                    options: [
                        "Hanya Direksi",
                        "Seluruh Karyawan",
                        "Divisi HRD saja",
                        "Tim Eksternal",
                    ],
                    correct: 1,
                },
            ],
        },
    ],
    links: [],
};

const categories = ["Semua", "SOP", "Kewajiban", "Sosialisasi"];

export default function QuizList({ auth, quizzes = mockQuizzes }) {
    const user = auth?.user ?? { name: "Karyawan" };

    console.log(quizzes);

    const quizList = quizzes ?? [];
    const paginationLinks = quizzes?.links ?? [];

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedType, setSelectedType] = useState("Semua");
    const [selectedId, setSelectedId] = useState(null);

    const [popup, setPopup] = useState("");

    // Menggunakan useForm standar dari Inertia
    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: "",
        description: "",
        quiz_type: "",
        quiz_time: "",
        passing_score: "",
        unique_position: "",
    });

    console.log(data)

    // State to track selected quiz for viewing all questions
    const [editData, setEditData] = useState(null);

    const filteredQuizzes = useMemo(() => {
        return quizList.filter((quiz) => {
            const matchesSearch =
                quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                quiz.description
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase());
            const matchesCategory =
                selectedType === "Semua" ||
                quiz.quiz_type === selectedType;

            return matchesSearch && matchesCategory;
        });
    }, [quizList, searchQuery, selectedType]);

    const handleCreateQuizSubmit = (e) => {
        e.preventDefault();

        // Contoh pengiriman data menggunakan Inertia.post
        post(route("quizzes.store"), {
            onSuccess: () => {
                setPopup(""); // Tutup modal setelah sukses
                toast.success('Berhasil menambahkan quiz.')
                reset(); // Reset form
            },
        });
    };
    
    const handleUpdateQuizSubmit = (e) => {
        e.preventDefault();

        // Contoh pengiriman data menggunakan Inertia.post
        put(route("quizzes.update", selectedId), {
            onSuccess: () => {
                setPopup(""); // Tutup modal setelah sukses
                setSelectedId(null)
                toast.success('Berhasil memperbarui quiz.')
                reset(); // Reset form
            },
        });
    };
    
    
    const handleDeleteQuizSubmit = (e) => {
        e.preventDefault();

        console.log("Selected Quiz ID:", selectedId); // Cek apakah ini bernilai null/undefined

        if (!selectedId) {
            console.error("ID Kuis tidak ditemukan!");
            return;
        }

        router.delete(route("quizzes.delete", { quiz: selectedId }), {
            onSuccess: () => {
                setPopup("");
                setSelectedId(null);
                toast.success("Berhasil delete quiz.");
            },
        });
    };
    

    console.log(filteredQuizzes);

    return (
        <AuthenticatedLayout>
            <Head title="Daftar Kuis - Learn & Grow" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-8 py-4">
                    {/* Header Banner */}
                    <div className="overflow-hidden rounded-3xl bg-[#282B64] text-white shadow-xl shadow-[#282B64]/10">
                        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
                            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#F0C653]/20 blur-3xl" />
                            <div className="absolute -bottom-20 right-48 h-56 w-56 rounded-full bg-[#4698C2]/20 blur-3xl" />

                            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/70">
                                        <span>Learn & Grow</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Daftar Kuis
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-3">
                                        <ClipboardList className="h-8 w-8 text-[#F0C653]" />
                                        Perpustakaan Kuis & Evaluasi
                                    </h1>
                                    <p className="mt-4 text-base leading-relaxed text-white/80">
                                        Klik pada kartu kuis untuk melihat
                                        daftar seluruh pertanyaan dan kunci
                                        jawaban yang tersedia di dalamnya.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setPopup("newQuiz")}
                                    className="flex items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur border border-white/20 transition hover:bg-white/20 shadow-sm"
                                >
                                    <Plus className="h-4 w-4" />
                                    New Quiz
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Filter & Search Toolbar */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                        <div className="relative w-full md:max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                                <Search className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul kuis..."
                                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20"
                            />
                        </div>

                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                            <div className="flex shrink-0 items-center gap-1.5 pl-1 pr-2 text-neutral-400">
                                <Filter className="h-4 w-4" />
                            </div>
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => setSelectedType(category)}
                                    className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                                        selectedType === category
                                            ? "bg-[#484D91] text-white shadow-md shadow-[#484D91]/20"
                                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* HORIZONTAL QUIZ CARDS LIST */}
                    {filteredQuizzes.length > 0 ? (
                        <div className="space-y-4">
                            {filteredQuizzes.map((quiz) => {
                                const isCompleted =
                                    quiz.status === "Selesai" ||
                                    quiz.score !== null;
                                return (
                                    <Link
                                        key={quiz.id}
                                        href={route("quizzes.details", quiz.id)}
                                        className="group relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-[#484D91] cursor-pointer"
                                    >
                                        <div className="space-y-2 flex-1">
                                            <div className="flex items-center gap-3">
                                                <span className="rounded-full bg-[#484D91]/10 px-3 py-1 text-xs font-semibold text-[#484D91]">
                                                    {quiz.quiz_type}
                                                </span>
                                                <span className="rounded-full bg-[#484D91]/10 px-3 py-1 text-xs font-semibold text-[#484D91]">
                                                    {quiz.unique_position}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-bold text-neutral-900 group-hover:text-[#484D91] transition">
                                                {quiz.title}
                                            </h3>

                                            <p className="text-sm text-neutral-500 line-clamp-1 leading-relaxed">
                                                {quiz.description}
                                            </p>

                                            <div className="flex items-center gap-6 pt-2 text-xs text-neutral-400">
                                                <div className="flex items-center gap-1.5">
                                                    <HelpCircle className="h-4 w-4 text-[#484D91]" />
                                                    <span>
                                                        {quiz.questions_count}{" "}
                                                        Pertanyaan
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-4 w-4" />
                                                    <span>
                                                        Waktu: {quiz.quiz_time}{" "}
                                                        menit
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Astroid className="h-4 w-4" />
                                                    <span>
                                                        Batas Lulus:{" "}
                                                        {quiz.passing_score}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col h-full items-end gap-3 w-full md:w-auto justify-between pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100">
                                            <div className="flex gap-5">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Mencegah link card ikut terpanggil
                                                        e.preventDefault();

                                                        setPopup("editQuiz");
                                                        setSelectedId(quiz.id);
                                                        setData(
                                                            "title",
                                                            quiz.title,
                                                        );
                                                        setData(
                                                            "description",
                                                            quiz.description,
                                                        );
                                                        setData(
                                                            "quiz_type",
                                                            quiz.quiz_type,
                                                        );
                                                        setData(
                                                            "quiz_time",
                                                            quiz.quiz_time,
                                                        );
                                                        setData(
                                                            "passing_score",
                                                            quiz.passing_score,
                                                        );
                                                        setData(
                                                            "unique_position",
                                                            quiz.unique_position,
                                                        );
                                                    }}
                                                    className="p-2 bg-neutral-100 rounded-lg hover:bg-neutral-200"
                                                >
                                                    <Edit className="w-5 h-5 text-neutral-500" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Mencegah link card ikut terpanggil
                                                        e.preventDefault();

                                                        setPopup("deleteQuiz");
                                                        setSelectedId(quiz.id);
                                                    }}
                                                    className="p-2 bg-neutral-100 rounded-lg hover:bg-neutral-200"
                                                >
                                                    <Trash className="w-5 h-5 text-neutral-500" />
                                                </button>
                                            </div>
                                            <button className="flex items-center gap-2 rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-700 transition group-hover:bg-[#484D91] group-hover:text-white">
                                                <span>Lihat Pertanyaan</span>
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white py-24 text-center">
                            <ClipboardList className="h-10 w-10 text-neutral-400 mb-2" />
                            <h3 className="text-lg font-semibold text-neutral-900">
                                Tidak ada kuis ditemukan
                            </h3>
                        </div>
                    )}
                </div>
            </div>

            {/* --- NEW QUIZ POPUP MODAL --- */}
            {popup === "newQuiz" && (
                <div
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setPopup("");
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                >
                    <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-neutral-100 animate-in fade-in zoom-in duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-[#282B64] rounded-t-3xl text-white">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-white/10 p-2 text-[#F0C653]">
                                    <ClipboardList className="h-5 w-5" />
                                </div>
                                <h3 className="text-lg font-bold tracking-tight">
                                    Create New Quiz
                                </h3>
                            </div>
                            <button
                                onClick={() => setPopup("")}
                                className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form
                            onSubmit={handleCreateQuizSubmit}
                            className="p-6 space-y-4"
                        >
                            {/* Title Field */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                                    Quiz Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.title}
                                    onChange={(e) =>
                                        setData("title", e.target.value)
                                    }
                                    placeholder="e.g., Kuis K3 & Keselamatan Kerja"
                                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20"
                                />
                                {errors.title && (
                                    <span className="text-xs text-red-500 mt-1">
                                        {errors.title}
                                    </span>
                                )}
                            </div>

                            {/* Description Field */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                                    Description
                                </label>
                                <textarea
                                    rows="3"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData("description", e.target.value)
                                    }
                                    placeholder="Jelaskan ringkasan atau tujuan dari kuis ini..."
                                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20 resize-none"
                                ></textarea>
                                {errors.description && (
                                    <span className="text-xs text-red-500 mt-1">
                                        {errors.description}
                                    </span>
                                )}
                            </div>

                            <div className="flex gap-10">
                                {/* Quiz Type Field */}
                                <div className="w-full">
                                    <DropdownString
                                        label={"Tipe Kuis"}
                                        list={[
                                            "SOP",
                                            "Kewajiban",
                                            "Sosialisasi",
                                        ]}
                                        data={data.quiz_type}
                                        setData={(value) =>
                                            setData("quiz_type", value)
                                        }
                                        errors={errors.quiz_type}
                                        placeholder="Pilih Kuis"
                                    />
                                </div>

                                {/* Quiz Type Field */}
                                <div className="w-full">
                                    <DropdownString
                                        label={"Position"}
                                        list={[
                                            "All",
                                            "Customer Service",
                                            "Teller",
                                            "Marketing",
                                        ]}
                                        data={data.unique_position}
                                        setData={(value) =>
                                            setData("unique_position", value)
                                        }
                                        errors={errors.unique_position}
                                        placeholder="Pilih Kuis"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-10">
                                {/* Quiz Time (Text with Numeric Input) Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                                        Durasi Kuis (Menit){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            required
                                            value={data.quiz_time}
                                            onChange={(e) => {
                                                // Hanya izinkan karakter angka
                                                const value =
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    );
                                                setData("quiz_time", value);
                                            }}
                                            maxLength={3}
                                            placeholder="15"
                                            className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 py-3 pr-20 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:bg-white focus:ring-4 focus:ring-[#484D91]/10"
                                        />
                                        <span className="absolute right-4 text-xs font-semibold text-neutral-400 pointer-events-none bg-neutral-100 px-2 py-1 rounded-lg">
                                            Menit
                                        </span>
                                    </div>
                                    {errors.quiz_time && (
                                        <p className="text-xs font-medium text-red-500 mt-1">
                                            {errors.quiz_time}
                                        </p>
                                    )}
                                </div>
                                {/* Quiz Time (Text with Numeric Input) Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                                        Skor Minimum (Poin){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            required
                                            value={data.passing_score}
                                            onChange={(e) => {
                                                // Hanya izinkan karakter angka
                                                const value =
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    );
                                                setData("passing_score", value);
                                            }}
                                            maxLength={3}
                                            placeholder="80"
                                            className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 py-3 pr-20 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:bg-white focus:ring-4 focus:ring-[#484D91]/10"
                                        />
                                        <span className="absolute right-4 text-xs font-semibold text-neutral-400 pointer-events-none bg-neutral-100 px-2 py-1 rounded-lg">
                                            / 100
                                        </span>
                                    </div>
                                    {errors.passing_score && (
                                        <p className="text-xs font-medium text-red-500 mt-1">
                                            {errors.passing_score}
                                        </p>
                                    )}
                                </div>
                            </div>
                            {/* Footer Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
                                <button
                                    type="button"
                                    onClick={() => setPopup("")}
                                    className="rounded-xl px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[#282B64] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 hover:bg-[#1f214d] transition disabled:opacity-50"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Kuis"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- NEW QUIZ POPUP MODAL --- */}
            {popup === "editQuiz" && (
                <div
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setPopup("");
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                >
                    <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden border border-neutral-100 animate-in fade-in zoom-in duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-[#282B64] text-white">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-white/10 p-2 text-[#F0C653]">
                                    <ClipboardList className="h-5 w-5" />
                                </div>
                                <h3 className="text-lg font-bold tracking-tight">
                                    Edit Quiz
                                </h3>
                            </div>
                            <button
                                onClick={() => setPopup("")}
                                className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form
                            onSubmit={handleUpdateQuizSubmit}
                            className="p-6 space-y-4"
                        >
                            {/* Title Field */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                                    Quiz Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.title}
                                    onChange={(e) =>
                                        setData("title", e.target.value)
                                    }
                                    placeholder="e.g., Kuis K3 & Keselamatan Kerja"
                                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20"
                                />
                                {errors.title && (
                                    <span className="text-xs text-red-500 mt-1">
                                        {errors.title}
                                    </span>
                                )}
                            </div>

                            {/* Description Field */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                                    Description
                                </label>
                                <textarea
                                    rows="3"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData("description", e.target.value)
                                    }
                                    placeholder="Jelaskan ringkasan atau tujuan dari kuis ini..."
                                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/20 resize-none"
                                ></textarea>
                                {errors.description && (
                                    <span className="text-xs text-red-500 mt-1">
                                        {errors.description}
                                    </span>
                                )}
                            </div>

                            <div className="flex gap-10">
                                {/* Quiz Type Field */}
                                <div className="w-full">
                                    <DropdownString
                                        label={"Tipe Kuis"}
                                        list={[
                                            "SOP",
                                            "Kewajiban",
                                            "Sosialisasi",
                                        ]}
                                        data={data.quiz_type}
                                        setData={(value) =>
                                            setData("quiz_type", value)
                                        }
                                        errors={errors.quiz_type}
                                        placeholder="Pilih Kuis"
                                    />
                                </div>

                                {/* Quiz Type Field */}
                                <div className="w-full">
                                    <DropdownString
                                        label={"Position"}
                                        list={[
                                            "All",
                                            "Customer Service",
                                            "Teller",
                                            "Marketing",
                                        ]}
                                        data={data.unique_position}
                                        setData={(value) =>
                                            setData("unique_position", value)
                                        }
                                        errors={errors.unique_position}
                                        placeholder="Pilih Kuis"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-10">
                                {/* Quiz Time (Text with Numeric Input) Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                                        Durasi Kuis (Menit){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            required
                                            value={data.quiz_time}
                                            onChange={(e) => {
                                                // Hanya izinkan karakter angka
                                                const value =
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    );
                                                setData("quiz_time", value);
                                            }}
                                            maxLength={3}
                                            placeholder="15"
                                            className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 py-3 pr-20 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:bg-white focus:ring-4 focus:ring-[#484D91]/10"
                                        />
                                        <span className="absolute right-4 text-xs font-semibold text-neutral-400 pointer-events-none bg-neutral-100 px-2 py-1 rounded-lg">
                                            Menit
                                        </span>
                                    </div>
                                    {errors.quiz_time && (
                                        <p className="text-xs font-medium text-red-500 mt-1">
                                            {errors.quiz_time}
                                        </p>
                                    )}
                                </div>
                                {/* Quiz Time (Text with Numeric Input) Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500">
                                        Skor Minimum (Poin){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            required
                                            value={data.passing_score}
                                            onChange={(e) => {
                                                // Hanya izinkan karakter angka
                                                const value =
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    );
                                                setData("passing_score", value);
                                            }}
                                            maxLength={3}
                                            placeholder="80"
                                            className="w-full rounded-2xl border border-neutral-200 bg-neutral-50/50 px-4 py-3 pr-20 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:bg-white focus:ring-4 focus:ring-[#484D91]/10"
                                        />
                                        <span className="absolute right-4 text-xs font-semibold text-neutral-400 pointer-events-none bg-neutral-100 px-2 py-1 rounded-lg">
                                            / 100
                                        </span>
                                    </div>
                                    {errors.passing_score && (
                                        <p className="text-xs font-medium text-red-500 mt-1">
                                            {errors.passing_score}
                                        </p>
                                    )}
                                </div>
                            </div>
                            {/* Footer Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
                                <button
                                    type="button"
                                    onClick={() => setPopup("")}
                                    className="rounded-xl px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[#282B64] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 hover:bg-[#1f214d] transition disabled:opacity-50"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : "Update Kuis"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- NEW QUIZ POPUP MODAL --- */}
            {popup === "deleteQuiz" && (
                // <div
                    
                //     className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                // >
                //     <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white shadow-2xl overflow-hidden border border-neutral-100 animate-in fade-in zoom-in duration-200 space-y-6">
                //         {/* Header / Ikon Peringatan */}
                //         <div className="flex flex-col items-center text-center space-y-3">
                //             <div className="h-14 w-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                //                 <Trash2 className="h-7 w-7" />
                //             </div>
                //             <div className="space-y-1">
                //                 <h3 className="text-xl font-bold text-neutral-900">
                //                     Hapus Kuis Ini?
                //                 </h3>
                //                 <p className="text-sm text-neutral-500 leading-relaxed">
                //                     Tindakan ini tidak dapat dibatalkan. Semua
                //                     pertanyaan dan riwayat pengerjaan terkait
                //                     kuis ini akan dihapus permanen.
                //                 </p>
                //             </div>
                //         </div>

                //         {/* Tombol Aksi */}
                //         <div className="flex items-center gap-3 pt-2">
                //             <button
                //                 type="button"
                                // onClick={() => setPopup("")}
                //                 className="flex-1 px-5 py-3 rounded-2xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
                //             >
                //                 Batal
                //             </button>
                //             <button
                //                 type="button"
                //                 onClick={(e) => {
                //                     handleDeleteQuizSubmit(e);
                //                 }}
                //                 className="flex-1 px-5 py-3 rounded-2xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition shadow-lg shadow-rose-600/20"
                //             >
                //                 Ya, Hapus
                //             </button>
                //         </div>
                //     </div>
                // </div>
                <div
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setPopup("");
                        }
                    }}
                                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                                >
                                    <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
                                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                                            <Trash2 className="h-6 w-6" />
                                        </div>
                
                                        <h3 className="text-lg font-bold text-neutral-900">
                                                                                Hapus Kuis Ini?
                                        </h3>
                
                                        <p className="text-sm text-neutral-500 leading-relaxed">
                                            Tindakan ini tidak dapat dibatalkan. Semua
                                            pertanyaan dan riwayat pengerjaan terkait
                                            kuis ini akan dihapus permanen.
                                        </p>
                
                                        <div className="mt-6 flex justify-end gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setPopup("")}
                                                className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
                                            >
                                                Batal
                                            </button>
                
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    handleDeleteQuizSubmit(e);
                                                }}
                                                disabled={processing}
                                                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                                            >
                                                {processing ? "Menghapus..." : "Ya, Hapus"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
            )}
        </AuthenticatedLayout>
    );
}
