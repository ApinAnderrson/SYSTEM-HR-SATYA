import AvatarDisplay from "@/Components/reusable/Avatar";
import { DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm } from "@inertiajs/react";
import {
    ArrowUpRight,
    Briefcase,
    BriefcaseBusiness,
    Building2,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Edit3,
    FileText,
    GraduationCap,
    IdCard,
    KeyRound,
    Palmtree,
    PhoneCall,
    ShieldCheck,
    Signature,
    User,
    Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const idFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatDate(date) {
    if (date == null || date === "") return "—";
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) return "—";
    return idFormatter.format(parsedDate);
}

function ProfileField({ label, value, colSpan = 1, className = "" }) {
    return (
        <div
            className={`rounded-xl bg-neutral-50 p-4 border border-neutral-100 ${
                colSpan === 2 ? "sm:col-span-2" : ""
            }`}
        >
            <p className="text-xs font-medium text-neutral-500 mb-1">{label}</p>
            <p className={`text-sm font-semibold text-neutral-900 break-words ${className}`}>
                {value || "—"}
            </p>
        </div>
    );
}

const CAREER_TYPE_BADGES = {
    mutation: {
        label: "Mutasi",
        className: "bg-sky-50 text-sky-700 border-sky-200",
    },
    delegation: {
        label: "Delegasi",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    committee: {
        label: "Komite / Kepanitiaan",
        className: "bg-[#484D91]/10 text-[#282B64] border-[#484D91]/20",
    },
};

const CAREER_FILTER_OPTIONS = [
    { key: "all", label: "Semua" },
    { key: "mutation", label: "Mutasi" },
    { key: "delegation", label: "Delegasi" },
    { key: "committee", label: "Komite" },
];

function CareerLog({ logs = [] }) {
    const [activeFilter, setActiveFilter] = useState("all");

    const normalizeCategory = (val = "") => {
        const lower = String(val).toLowerCase().trim();
        return lower === "commitee" ? "committee" : lower;
    };

    const filteredLogs =
        activeFilter === "all"
            ? logs
            : logs.filter(
                  (log) => normalizeCategory(log.category) === activeFilter,
              );

    return (
        <div className="mt-6 border-t border-neutral-100 pt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[#484D91]" />
                    <h3 className="text-sm font-semibold text-neutral-900">
                        Riwayat Karir
                    </h3>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                        {filteredLogs.length}
                    </span>
                </div>

                {logs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        {CAREER_FILTER_OPTIONS.map((opt) => (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => setActiveFilter(opt.key)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                                    activeFilter === opt.key
                                        ? "bg-[#282B64] text-white"
                                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70"
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {filteredLogs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center">
                    <p className="text-xs font-medium text-neutral-500">
                        Belum ada catatan riwayat karir pada kategori ini.
                    </p>
                </div>
            ) : (
                <ol className="relative ml-2.5 space-y-4 border-l-2 border-neutral-200 pl-5">
                    {filteredLogs.map((log, idx) => {
                        const categoryKey = normalizeCategory(log.category);
                        const isLatestMutation =
                            categoryKey === "mutation" &&
                            logs.findIndex(
                                (item) =>
                                    normalizeCategory(item.category) ===
                                    "mutation",
                            ) === logs.indexOf(log);

                        const badge = CAREER_TYPE_BADGES[categoryKey] ?? {
                            label: log.category || "Lainnya",
                            className:
                                "bg-neutral-100 text-neutral-700 border-neutral-200",
                        };

                        const hasFrom = log.from_position || log.from_division;
                        const hasTo = log.to_position || log.to_division;

                        return (
                            <li
                                key={log.id ?? idx}
                                className="relative rounded-xl border border-neutral-100 bg-neutral-50 p-4 transition hover:border-neutral-200"
                            >
                                {/* Timeline Node */}
                                <span
                                    className={`absolute -left-[27px] top-5 h-3 w-3 rounded-full ring-4 ring-white ${
                                        isLatestMutation
                                            ? "bg-[#282B64]"
                                            : "bg-neutral-300"
                                    }`}
                                />

                                <div className="flex flex-wrap flex-col items-start justify-between gap-2">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-semibold text-neutral-900">
                                                {log.title ||
                                                    log.to_position ||
                                                    log.role ||
                                                    "—"}
                                            </p>
                                            <span
                                                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                                            >
                                                {badge.label}
                                            </span>
                                            {isLatestMutation && (
                                                <span className="rounded-md bg-[#282B64] px-2 py-0.5 text-[11px] font-medium text-white">
                                                    Posisi Saat Ini
                                                </span>
                                            )}
                                        </div>

                                        {/* Peran / Role (Untuk Committee & Delegation) */}
                                        {log.role && (
                                            <p className="mt-1 text-xs font-medium text-neutral-700">
                                                Peran: {log.role}
                                            </p>
                                        )}

                                        {/* Perpindahan Divisi & Jabatan (Untuk Mutation & Delegation) */}
                                        {(hasFrom || hasTo) && (
                                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                                                {hasFrom && (
                                                    <span className="rounded-md bg-white px-2 py-0.5 border border-neutral-200/80">
                                                        {[
                                                            log.from_position,
                                                            log.from_division,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" • ")}
                                                    </span>
                                                )}

                                                {hasFrom && hasTo && (
                                                    <span className="text-neutral-400">
                                                        →
                                                    </span>
                                                )}

                                                {hasTo && (
                                                    <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-neutral-800 border border-neutral-200/80">
                                                        {[
                                                            log.to_position,
                                                            log.to_division,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" • ")}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>
                                            {formatDate(log.start_date)}
                                            {log.end_date
                                                ? ` – ${formatDate(log.end_date)}`
                                                : categoryKey === "mutation"
                                                  ? " – Sekarang"
                                                  : ""}
                                        </span>
                                    </div>
                                </div>

                                {(log.reference_number || log.notes) && (
                                    <div className="mt-3 space-y-1.5 border-t border-neutral-200/70 pt-2.5 text-xs text-neutral-500">
                                        {log.reference_number && (
                                            <div className="inline-flex items-center gap-1.5 font-medium text-neutral-600">
                                                <FileText className="h-3.5 w-3.5 text-neutral-400" />
                                                <span>
                                                    No. Referensi:{" "}
                                                    {log.reference_number}
                                                </span>
                                            </div>
                                        )}

                                        {log.notes && (
                                            <p className="text-neutral-600 leading-relaxed">
                                                {log.notes}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
export default function ProfilePage({ auth, nominatives, careerLogs = [] }) {
    const user = auth?.user ?? {};
    const nominative = nominatives ?? {};

    const formatInitialDate = (dateVal) =>
        dateVal ? String(dateVal).slice(0, 10) : "";

    // Field data disesuaikan dengan schema database English (nominatives)
    const { data, setData, reset, errors } = useForm({
        // Kepegawaian & Pekerjaan
        nip: nominative.nip || user.nik || user.nip || "",
        full_name: nominative.full_name || user.name || "",
        position: nominative.position || user.position_name || "",
        extension_number:
            nominative.extension_number || user.extension_number || "",
        department:
            nominative.department || user.division || user.department || "",
        date_joined: formatInitialDate(
            nominative.date_joined || user.date_of_entry,
        ),

        // Pribadi & Pendidikan
        place_of_birth: nominative.place_of_birth || user.birth_place || "",
        date_of_birth: formatInitialDate(
            nominative.date_of_birth || user.birth_date,
        ),
        religion: nominative.religion || user.religion || "",
        gender: nominative.gender || user.gender || "",
        blood_type: nominative.blood_type || user.blood_type || "",
        highest_education:
            nominative.highest_education || user.last_education || "",
        current_education:
            nominative.current_education || user.ongoing_education || "",
        university_name:
            nominative.university_name || user.university_name || "",
        major: nominative.major || user.major || "",

        // Identitas & Legalitas
        family_card_number: nominative.family_card_number || user.no_kk || "",
        national_id_number: nominative.national_id_number || user.no_ktp || "",
        id_card_expiry_date: formatInitialDate(
            nominative.id_card_expiry_date || user.valid_until,
        ),
        tax_id_number: nominative.tax_id_number || user.npwp || "",

        // Kontak & Domisili
        whatsapp_number:
            nominative.whatsapp_number ||
            user.whatsapp_number ||
            user.num_tlp ||
            "",
        email: nominative.email || user.email || "",
        home_phone: nominative.home_phone || user.home_phone || "",
        phone_number:
            nominative.phone_number || user.phone_number || user.num_tlp || "",
        domicile_address:
            nominative.domicile_address ||
            user.address ||
            user.domicile_address ||
            "",
        subdistrict: nominative.subdistrict || user.domicile_kelurahan || "",
        district: nominative.district || user.domicile_kecamatan || "",

        // Data Keluarga
        mother_name: nominative.mother_name || user.mother_name || "",
        father_name: nominative.father_name || user.father_name || "",
        marital_status: nominative.marital_status || user.marriage_status || "",
        spouse_name: nominative.spouse_name || user.spouse_name || "",
        spouse_birth_date: formatInitialDate(
            nominative.spouse_birth_date || user.spouse_birth_date,
        ),
        number_of_children:
            nominative.number_of_children ?? user.number_of_children ?? 0,
        child_1_name: nominative.child_1_name || user.child_1_name || "",
        child_1_date_of_birth: formatInitialDate(
            nominative.child_1_date_of_birth || user.child_1_birth_date,
        ),
        child_2_name: nominative.child_2_name || user.child_2_name || "",
        child_2_date_of_birth: formatInitialDate(
            nominative.child_2_date_of_birth || user.child_2_birth_date,
        ),
        child_3_name: nominative.child_3_name || user.child_3_name || "",
        child_3_date_of_birth: formatInitialDate(
            nominative.child_3_date_of_birth || user.child_3_birth_date,
        ),

        // Keamanan & Berkas
        password: "",
        password_confirmation: "",
        signature: user.signature_link || "",
    });

    // Navigasi kartu aktif (0 s.d 4)
    const [currentCard, setCurrentCard] = useState(0);
    const [selected, setSelected] = useState("");

    const cards = [
        {
            id: 0,
            title: "Informasi Pekerjaan",
            subtitle:
                "Detail NIP, jabatan, unit penempatan, nomor ekstensi, dan riwayat karir.",
            icon: Building2,
        },
        {
            id: 1,
            title: "Biodata & Pendidikan",
            subtitle:
                "Tempat tanggal lahir, agama, golongan darah, dan latar belakang studi.",
            icon: GraduationCap,
        },
        {
            id: 2,
            title: "Identitas & Pajak",
            subtitle:
                "Dokumen kependudukan (KTP, KK) dan nomor pokok wajib pajak.",
            icon: IdCard,
        },
        {
            id: 3,
            title: "Kontak & Domisili",
            subtitle:
                "Kontak telepon/WhatsApp dan alamat tempat tinggal saat ini.",
            icon: PhoneCall,
        },
        {
            id: 4,
            title: "Data Keluarga",
            subtitle: "Orang tua kandung, pasangan, dan informasi anak.",
            icon: Users,
        },
    ];

    const getGoogleDriveId = (url = "") => {
        const match = url.match(/\/d\/([^/]+)|[?&]id=([^&]+)/);
        return match?.[1] || match?.[2] || null;
    };

    const driveId = getGoogleDriveId(user.signature_link);
    const thumbnailUrl = driveId
        ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`
        : "/images/pdf-placeholder.png";

    const [showPassword, setShowPassword] = useState({
        new: false,
        confirm: false,
    });
    const passwordsMatch =
        data.password === data.password_confirmation &&
        data.password?.length > 0;
    const isFormValid = passwordsMatch && data.password?.length > 0;

    const religions = [
        "Islam",
        "Katolik",
        "Protestan",
        "Hindu",
        "Buddha",
        "Konghucu",
    ];

    function updateSignature() {
        router.put("/profile/updateSignature", data, {
            onSuccess: () => {
                reset("signature");
                setSelected("");
                toast.success("Tanda tangan berhasil diupdate.");
            },
            onError: (err) =>
                toast.error(
                    err.from ??
                        Object.values(err)[0] ??
                        "Tanda tangan gagal diupdate.",
                ),
        });
    }

    function updatePassword() {
        router.put("/profile/updatePassword", data, {
            onSuccess: () => {
                reset("password", "password_confirmation");
                setSelected("");
                toast.success("Password berhasil diupdate.");
            },
            onError: (err) =>
                toast.error(
                    err.from ??
                        Object.values(err)[0] ??
                        "Password gagal diupdate.",
                ),
        });
    }

    function updateInformation() {
        router.put("/profile/updateInformation", data, {
            onSuccess: () => {
                setSelected("");
                toast.success("Informasi profil berhasil diupdate.");
            },
            onError: (err) =>
                toast.error(
                    err.from ??
                        Object.values(err)[0] ??
                        "Informasi profil gagal diupdate.",
                ),
        });
    }

    const nextCard = () => {
        if (currentCard < cards.length - 1) setCurrentCard((prev) => prev + 1);
    };

    const prevCard = () => {
        if (currentCard > 0) setCurrentCard((prev) => prev - 1);
    };

    const ActiveIcon = cards[currentCard].icon;

    return (
        <AuthenticatedLayout user={user}>
            <Head title="Profil Karyawan" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6 py-8">
                    {/* HERO BANNER */}
                    <div className="overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                        <div className="relative px-6 py-7 sm:px-8 sm:py-10">
                            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl" />
                            <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl" />

                            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-5">
                                    <div className="p-3 bg-white rounded-md">
                                    <div
                                                            className={`flex items-center rounded-xl bg-neutral-50 `}
                                                        >
                                                            <AvatarDisplay
                                                                employeeName={user.name}
                                                                className="h-10 w-10 text-sm"
                                                            />
                                                        </div>
                                                        </div>
                                    <div>
                                        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-white/65">
                                            <span>Akun Pengguna</span>
                                            <ChevronRight className="h-3.5 w-3.5" />
                                            <span className="text-white">
                                                Profil
                                            </span>
                                        </div>
                                        <h1 className="text-2xl capitalize font-semibold tracking-tight sm:text-3xl">
                                            {data.full_name || user.name}
                                        </h1>
                                        <p className="mt-1 flex items-center gap-2 text-sm capitalize text-white/70">
                                            <BriefcaseBusiness className="h-4 w-4" />
                                            {data.position || "Jabatan"} •{" "}
                                            {data.department || "Departemen"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex w-fit items-center gap-4 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur">
                                    <div className="grid h-10 w-10 place-items-center rounded-full bg-[#F0C653]/20 text-[#F0C653]">
                                        <Palmtree className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/60">
                                            Sisa Cuti Tahunan
                                        </p>
                                        <p className="text-xl font-bold">
                                            {user.remaining_annual_leave ?? 0}{" "}
                                            <span className="text-sm font-medium text-white/70">
                                                hari
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
                        {/* KONTEN UTAMA: CAROUSEL CARD */}
                        <div className="space-y-4">
                            {/* TAB PILLS INDICATOR */}
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                                {cards.map((item, index) => {
                                    const PillIcon = item.icon;
                                    const isActive = currentCard === index;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() =>
                                                setCurrentCard(index)
                                            }
                                            className={`flex items-center gap-2 shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                                isActive
                                                    ? "bg-[#282B64] text-white shadow-sm"
                                                    : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
                                            }`}
                                        >
                                            <PillIcon className="h-3.5 w-3.5" />
                                            <span>{item.title}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* CARD AKTIF */}
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6 transition-all duration-300">
                                <div className="mb-5 flex items-start gap-3 border-b border-neutral-100 justify-between pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                                            <ActiveIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h2 className="font-semibold text-neutral-900">
                                                    {cards[currentCard].title}
                                                </h2>
                                                <span className="text-xs font-medium text-neutral-400">
                                                    ({currentCard + 1} dari{" "}
                                                    {cards.length})
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-xs text-neutral-500">
                                                {cards[currentCard].subtitle}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() =>
                                            setSelected("user_information")
                                        }
                                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-neutral-100 transition"
                                        title="Edit Data"
                                    >
                                        <Edit3 className="w-5 h-5 text-neutral-600 hover:text-black" />
                                    </button>
                                </div>

                                {/* CARD 0: INFORMASI PEKERJAAN & CAREER LOG */}
                                {currentCard === 0 && (
                                    <>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <ProfileField
                                                label="NIP"
                                                value={data.nip}
                                            />
                                            <ProfileField
                                                className="capitalize"
                                                label="Nama Pegawai"
                                                value={data.full_name}
                                            />
                                            <ProfileField
                                                label="Jabatan"
                                                value={data.position}
                                            />
                                            <ProfileField
                                                label="Nomor Extention"
                                                value={data.extension_number}
                                            />
                                            <ProfileField
                                                label="Departemen"
                                                value={data.department}
                                            />
                                            <ProfileField
                                                label="Tanggal Masuk"
                                                value={formatDate(
                                                    data.date_joined,
                                                )}
                                            />
                                        </div>

                                        <CareerLog logs={careerLogs} />
                                    </>
                                )}

                                {/* CARD 1: BIODATA & PENDIDIKAN */}
                                {currentCard === 1 && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <ProfileField
                                            label="Tempat Lahir"
                                            value={data.place_of_birth}
                                        />
                                        <ProfileField
                                            label="Tanggal Lahir"
                                            value={formatDate(
                                                data.date_of_birth,
                                            )}
                                        />
                                        <ProfileField
                                            label="Jenis Kelamin"
                                            value={
                                                data.gender === "male" ||
                                                data.gender === "L" ||
                                                data.gender === "pria"
                                                    ? "Laki-laki"
                                                    : data.gender ===
                                                            "female" ||
                                                        data.gender === "P" ||
                                                        data.gender === "wanita"
                                                      ? "Perempuan"
                                                      : data.gender
                                            }
                                        />
                                        <ProfileField
                                            label="Agama"
                                            value={data.religion}
                                        />
                                        <ProfileField
                                            label="Golongan Darah"
                                            value={data.blood_type}
                                        />
                                        <ProfileField
                                            label="Pendidikan Terakhir"
                                            value={data.highest_education}
                                        />
                                        <ProfileField
                                            label="Pendidikan Berjalan"
                                            value={data.current_education}
                                        />
                                        <ProfileField
                                            label="Nama Universitas"
                                            value={data.university_name}
                                        />
                                        <ProfileField
                                            label="Jurusan"
                                            value={data.major}
                                            colSpan={2}
                                        />
                                    </div>
                                )}

                                {/* CARD 2: IDENTITAS & LEGALITAS */}
                                {currentCard === 2 && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <ProfileField
                                            label="Nomor KK"
                                            value={data.family_card_number}
                                        />
                                        <ProfileField
                                            label="Nomor KTP"
                                            value={data.national_id_number}
                                        />
                                        <ProfileField
                                            label="Berlaku Sampai Dengan"
                                            value={formatDate(
                                                data.id_card_expiry_date,
                                            )}
                                        />
                                        <ProfileField
                                            label="No. NPWP"
                                            value={data.tax_id_number}
                                        />
                                    </div>
                                )}

                                {/* CARD 3: KONTAK & DOMISILI */}
                                {currentCard === 3 && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <ProfileField
                                            label="Nomor Whatsapp*"
                                            value={data.whatsapp_number}
                                        />
                                        <ProfileField
                                            label="Email Address"
                                            value={data.email}
                                        />
                                        <ProfileField
                                            label="Nomor Handphone"
                                            value={data.phone_number}
                                        />
                                        <ProfileField
                                            label="Telepon Rumah"
                                            value={data.home_phone}
                                        />
                                        <ProfileField
                                            label="Alamat Domisili"
                                            value={data.domicile_address}
                                            colSpan={2}
                                        />
                                        <ProfileField
                                            label="Kelurahan Domisili"
                                            value={data.subdistrict}
                                        />
                                        <ProfileField
                                            label="Kecamatan Domisili"
                                            value={data.district}
                                        />
                                    </div>
                                )}

                                {/* CARD 4: DATA KELUARGA */}
                                {currentCard === 4 && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <ProfileField
                                            label="Nama Ibu Kandung"
                                            value={data.mother_name}
                                        />
                                        <ProfileField
                                            label="Nama Bapak Kandung"
                                            value={data.father_name}
                                        />
                                        <ProfileField
                                            label="Status Perkawinan"
                                            value={data.marital_status}
                                        />
                                        <ProfileField
                                            label="Jumlah Anak"
                                            value={
                                                data.number_of_children != null
                                                    ? `${data.number_of_children}`
                                                    : "—"
                                            }
                                        />
                                        <ProfileField
                                            label="Nama Istri / Suami"
                                            value={data.spouse_name}
                                        />
                                        <ProfileField
                                            label="Tgl Lahir Istri / Suami"
                                            value={formatDate(
                                                data.spouse_birth_date,
                                            )}
                                        />
                                        <ProfileField
                                            label="Nama Anak Ke-1"
                                            value={data.child_1_name}
                                        />
                                        <ProfileField
                                            label="Tgl Lahir Anak Ke-1"
                                            value={formatDate(
                                                data.child_1_date_of_birth,
                                            )}
                                        />
                                        <ProfileField
                                            label="Nama Anak Ke-2"
                                            value={data.child_2_name}
                                        />
                                        <ProfileField
                                            label="Tgl Lahir Anak Ke-2"
                                            value={formatDate(
                                                data.child_2_date_of_birth,
                                            )}
                                        />
                                        <ProfileField
                                            label="Nama Anak Ke-3"
                                            value={data.child_3_name}
                                        />
                                        <ProfileField
                                            label="Tgl Lahir Anak Ke-3"
                                            value={formatDate(
                                                data.child_3_date_of_birth,
                                            )}
                                        />
                                    </div>
                                )}

                                {/* TOMBOL NAVIGASI PREV & NEXT */}
                                <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={prevCard}
                                        disabled={currentCard === 0}
                                        className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        Sebelumnya
                                    </button>

                                    <div className="flex gap-1.5">
                                        {cards.map((_, i) => (
                                            <span
                                                key={i}
                                                className={`h-2 rounded-full transition-all ${
                                                    currentCard === i
                                                        ? "w-6 bg-[#282B64]"
                                                        : "w-2 bg-neutral-200"
                                                }`}
                                            />
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={nextCard}
                                        disabled={
                                            currentCard === cards.length - 1
                                        }
                                        className="flex items-center gap-1.5 rounded-xl bg-[#282B64] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f224f] disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        Selanjutnya
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </section>
                        </div>

                        {/* SIDEBAR */}
                        <aside className="space-y-4 lg:sticky lg:top-24">
                            <div className="rounded-2xl border border-[#484D91]/15 bg-[#484D91]/5 p-5">
                                <div className="mb-4 flex items-center gap-2 text-[#282B64]">
                                    <ShieldCheck className="h-5 w-5" />
                                    <h2 className="font-semibold">
                                        Keamanan Akun
                                    </h2>
                                </div>
                                <p className="mb-5 text-sm text-neutral-600 leading-relaxed">
                                    Jaga keamanan akun Anda. Pastikan untuk
                                    memperbarui password secara berkala.
                                </p>
                                <button
                                    onClick={() => setSelected("password")}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#484D91] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#484D91]/20 transition hover:bg-[#3B407E]"
                                >
                                    <KeyRound className="h-4 w-4" />
                                    Ubah Password
                                </button>
                            </div>

                            {/* TANDA TANGAN */}
                            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2 justify-between">
                                    <div className="flex gap-2 items-center">
                                        <Signature className="h-5 w-5 text-neutral-700" />
                                        <h2 className="font-semibold text-neutral-900">
                                            Tanda Tangan
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => setSelected("signature")}
                                        className="rounded-lg p-1 hover:bg-neutral-100 transition"
                                        title="Ubah Tanda Tangan"
                                    >
                                        <Edit3 className="w-4 h-4 text-black/50 hover:text-black" />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-3">
                                    <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3">
                                        <div className="relative w-full h-44 overflow-hidden rounded-lg bg-neutral-100">
                                            <img
                                                src={thumbnailUrl}
                                                alt="Preview Tanda Tangan"
                                                className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
                                            />
                                            {user.signature_link && (
                                                <a
                                                    href={user.signature_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="absolute inset-0"
                                                    aria-label="Buka Tanda Tangan"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {/* MODAL: EDIT TANDA TANGAN */}
            {selected === "signature" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(e) =>
                        e.target === e.currentTarget && setSelected("")
                    }
                >
                    <div className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#484D91]">
                                    Berkas Karyawan
                                </p>
                                <h2 className="mt-1 text-xl font-bold">
                                    Link Drive Tanda Tangan
                                </h2>
                                <p className="text-xs text-neutral-500 mt-1">
                                    Tempelkan tautan sharing Google Drive untuk
                                    tanda tangan digital.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-4">
                            <input
                                type="text"
                                onChange={(e) =>
                                    setData("signature", e.target.value)
                                }
                                value={data.signature}
                                placeholder="https://drive.google.com/file/d/..."
                                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={updateSignature}
                                className="rounded-xl bg-[#484D91] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B407E]"
                            >
                                Simpan Tanda Tangan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: UBAH PASSWORD */}
            {selected === "password" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(e) =>
                        e.target === e.currentTarget && setSelected("")
                    }
                >
                    <div className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#484D91]">
                                    Keamanan
                                </p>
                                <h2 className="mt-1 text-xl font-bold">
                                    Ubah Password
                                </h2>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Tentukan password baru untuk memperbarui
                                    keamanan akun.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-6 space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Password Baru
                                </label>
                                <input
                                    type={
                                        showPassword.new ? "text" : "password"
                                    }
                                    onChange={(e) =>
                                        setData("password", e.target.value)
                                    }
                                    value={data.password}
                                    placeholder="Masukkan password baru"
                                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Konfirmasi Password Baru
                                </label>
                                <input
                                    type={
                                        showPassword.confirm
                                            ? "text"
                                            : "password"
                                    }
                                    onChange={(e) =>
                                        setData(
                                            "password_confirmation",
                                            e.target.value,
                                        )
                                    }
                                    value={data.password_confirmation}
                                    placeholder="Ulangi password baru"
                                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                />
                                {data.password_confirmation && (
                                    <p
                                        className={`mt-1.5 text-xs ${
                                            passwordsMatch
                                                ? "text-emerald-600"
                                                : "text-red-500"
                                        }`}
                                    >
                                        {passwordsMatch
                                            ? "✓ Password cocok"
                                            : "✕ Password tidak cocok"}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={!isFormValid}
                                onClick={updatePassword}
                                className="rounded-xl bg-[#484D91] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B407E] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Simpan Password
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: EDIT FORM LENGKAP */}
            {selected === "user_information" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(e) =>
                        e.target === e.currentTarget && setSelected("")
                    }
                >
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#484D91]">
                                    Formulir Pegawai
                                </p>
                                <h2 className="mt-1 text-xl font-bold">
                                    Edit Seluruh Data Profil
                                </h2>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Perbarui seluruh isian identitas
                                    kependudukan, kepegawaian, domisili, dan
                                    keluarga.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-6 space-y-6">
                            {/* 1. Kepegawaian */}
                            <div>
                                <h3 className="text-sm font-semibold text-neutral-800 mb-3">
                                    1. Kepegawaian
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            NIP
                                        </label>
                                        <input
                                            type="text"
                                            value={data.nip}
                                            onChange={(e) =>
                                                setData("nip", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Pegawai 
                                        </label>
                                        <input
                                            type="text"
                                            value={data.full_name}
                                            onChange={(e) =>
                                                setData(
                                                    "full_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Jabatan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.position}
                                            onChange={(e) =>
                                                setData(
                                                    "position",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nomor Extention
                                        </label>
                                        <input
                                            type="text"
                                            value={data.extension_number}
                                            onChange={(e) =>
                                                setData(
                                                    "extension_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Departemen
                                        </label>
                                        <input
                                            type="text"
                                            value={data.department}
                                            onChange={(e) =>
                                                setData(
                                                    "department",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tanggal Masuk
                                        </label>
                                        <input
                                            type="date"
                                            value={data.date_joined}
                                            onChange={(e) =>
                                                setData(
                                                    "date_joined",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 2. Biodata & Pendidikan */}
                            <div className="border-t border-slate-100 pt-5">
                                <h3 className="text-sm font-semibold text-neutral-800 mb-3">
                                    2. Biodata & Pendidikan
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tempat Lahir
                                        </label>
                                        <input
                                            type="text"
                                            value={data.place_of_birth}
                                            onChange={(e) =>
                                                setData(
                                                    "place_of_birth",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tanggal Lahir
                                        </label>
                                        <input
                                            type="date"
                                            value={data.date_of_birth}
                                            onChange={(e) =>
                                                setData(
                                                    "date_of_birth",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <DropdownString
                                        label="Agama"
                                        list={religions}
                                        data={data.religion}
                                        setData={(val) =>
                                            setData("religion", val)
                                        }
                                        errors={errors.religion}
                                        inputClass="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                    />
                                    <DropdownString
                                        label="Jenis Kelamin"
                                        list={["Laki-laki", "Perempuan"]}
                                        data={
                                            data.gender === "male" ||
                                            data.gender === "L" ||
                                            data.gender === "pria"
                                                ? "Laki-laki"
                                                : data.gender === "female" ||
                                                    data.gender === "P" ||
                                                    data.gender === "wanita"
                                                  ? "Perempuan"
                                                  : data.gender
                                        }
                                        setData={(val) =>
                                            setData(
                                                "gender",
                                                val === "Laki-laki"
                                                    ? "male"
                                                    : val === "Perempuan"
                                                      ? "female"
                                                      : val,
                                            )
                                        }
                                        errors={errors.gender}
                                        inputClass="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                    />
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Golongan Darah
                                        </label>
                                        <input
                                            type="text"
                                            value={data.blood_type}
                                            onChange={(e) =>
                                                setData(
                                                    "blood_type",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Pendidikan Terakhir
                                        </label>
                                        <input
                                            type="text"
                                            value={data.highest_education}
                                            onChange={(e) =>
                                                setData(
                                                    "highest_education",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Pendidikan Berjalan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.current_education}
                                            onChange={(e) =>
                                                setData(
                                                    "current_education",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Universitas
                                        </label>
                                        <input
                                            type="text"
                                            value={data.university_name}
                                            onChange={(e) =>
                                                setData(
                                                    "university_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Jurusan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.major}
                                            onChange={(e) =>
                                                setData("major", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 3. Identitas & Pajak */}
                            <div className="border-t border-slate-100 pt-5">
                                <h3 className="text-sm font-semibold text-neutral-800 mb-3">
                                    3. Identitas & Pajak
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nomor KK
                                        </label>
                                        <input
                                            type="text"
                                            value={data.family_card_number}
                                            onChange={(e) =>
                                                setData(
                                                    "family_card_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nomor KTP
                                        </label>
                                        <input
                                            type="text"
                                            value={data.national_id_number}
                                            onChange={(e) =>
                                                setData(
                                                    "national_id_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Berlaku Sampai Dengan
                                        </label>
                                        <input
                                            type="date"
                                            value={data.id_card_expiry_date}
                                            onChange={(e) =>
                                                setData(
                                                    "id_card_expiry_date",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            No. NPWP
                                        </label>
                                        <input
                                            type="text"
                                            value={data.tax_id_number}
                                            onChange={(e) =>
                                                setData(
                                                    "tax_id_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 4. Kontak & Domisili */}
                            <div className="border-t border-slate-100 pt-5">
                                <h3 className="text-sm font-semibold text-neutral-800 mb-3">
                                    4. Kontak & Domisili
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nomor Whatsapp*
                                        </label>
                                        <input
                                            type="text"
                                            value={data.whatsapp_number}
                                            onChange={(e) =>
                                                setData(
                                                    "whatsapp_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nomor Handphone
                                        </label>
                                        <input
                                            type="text"
                                            value={data.phone_number}
                                            onChange={(e) =>
                                                setData(
                                                    "phone_number",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Telepon Rumah
                                        </label>
                                        <input
                                            type="text"
                                            value={data.home_phone}
                                            onChange={(e) =>
                                                setData(
                                                    "home_phone",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Alamat Domisili
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={data.domicile_address}
                                            onChange={(e) =>
                                                setData(
                                                    "domicile_address",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Kelurahan Domisili
                                        </label>
                                        <input
                                            type="text"
                                            value={data.subdistrict}
                                            onChange={(e) =>
                                                setData(
                                                    "subdistrict",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Kecamatan Domisili
                                        </label>
                                        <input
                                            type="text"
                                            value={data.district}
                                            onChange={(e) =>
                                                setData(
                                                    "district",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* 5. Data Keluarga */}
                            <div className="border-t border-slate-100 pt-5">
                                <h3 className="text-sm font-semibold text-neutral-800 mb-3">
                                    5. Data Keluarga
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Ibu Kandung
                                        </label>
                                        <input
                                            type="text"
                                            value={data.mother_name}
                                            onChange={(e) =>
                                                setData(
                                                    "mother_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Bapak Kandung
                                        </label>
                                        <input
                                            type="text"
                                            value={data.father_name}
                                            onChange={(e) =>
                                                setData(
                                                    "father_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <DropdownString
                                            label="Status Perkawinan"
                                            list={[
                                                "Belum Menikah",
                                                "Menikah",
                                                "Cerai Hidup",
                                                "Cerai Mati",
                                            ]}
                                            data={
                                                data.marital_status ===
                                                    "single" ||
                                                data.marital_status ===
                                                    "belum menikah"
                                                    ? "Belum Menikah"
                                                    : data.marital_status ===
                                                            "married" ||
                                                        data.marital_status ===
                                                            "menikah"
                                                      ? "Menikah"
                                                      : data.marital_status ===
                                                              "divorced" ||
                                                          data.marital_status ===
                                                              "cerai hidup"
                                                        ? "Cerai Hidup"
                                                        : data.marital_status ===
                                                                "widowed" ||
                                                            data.marital_status ===
                                                                "cerai mati"
                                                          ? "Cerai Mati"
                                                          : data.marital_status
                                            }
                                            setData={(val) => {
                                                const statusMap = {
                                                    "Belum Menikah": "single",
                                                    Menikah: "married",
                                                    "Cerai Hidup": "divorced",
                                                    "Cerai Mati": "widowed",
                                                };
                                                setData(
                                                    "marital_status",
                                                    statusMap[val] || val,
                                                );
                                            }}
                                            errors={errors.marital_status}
                                            inputClass="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Jumlah Anak
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={data.number_of_children}
                                            onChange={(e) =>
                                                setData(
                                                    "number_of_children",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Istri / Suami
                                        </label>
                                        <input
                                            type="text"
                                            value={data.spouse_name}
                                            onChange={(e) =>
                                                setData(
                                                    "spouse_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tgl Lahir Istri/Suami
                                        </label>
                                        <input
                                            type="date"
                                            value={data.spouse_birth_date}
                                            onChange={(e) =>
                                                setData(
                                                    "spouse_birth_date",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Anak Ke-1
                                        </label>
                                        <input
                                            type="text"
                                            value={data.child_1_name}
                                            onChange={(e) =>
                                                setData(
                                                    "child_1_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tgl Lahir Anak Ke-1
                                        </label>
                                        <input
                                            type="date"
                                            value={data.child_1_date_of_birth}
                                            onChange={(e) =>
                                                setData(
                                                    "child_1_date_of_birth",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Anak Ke-2
                                        </label>
                                        <input
                                            type="text"
                                            value={data.child_2_name}
                                            onChange={(e) =>
                                                setData(
                                                    "child_2_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tgl Lahir Anak Ke-2
                                        </label>
                                        <input
                                            type="date"
                                            value={data.child_2_date_of_birth}
                                            onChange={(e) =>
                                                setData(
                                                    "child_2_date_of_birth",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Nama Anak Ke-3
                                        </label>
                                        <input
                                            type="text"
                                            value={data.child_3_name}
                                            onChange={(e) =>
                                                setData(
                                                    "child_3_name",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Tgl Lahir Anak Ke-3
                                        </label>
                                        <input
                                            type="date"
                                            value={data.child_3_date_of_birth}
                                            onChange={(e) =>
                                                setData(
                                                    "child_3_date_of_birth",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={updateInformation}
                                className="rounded-xl bg-[#484D91] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B407E]"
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