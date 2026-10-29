import { Dropdown, DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    ChevronRight,
    CircleUser,
    CircleUserRound,
    Clock3,
    Edit3,
    Heart,
    Icon,
    KeyRound,
    MapPin,
    Palmtree,
    ShieldCheck,
    Signature,
    User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// Menggunakan komponen SectionTitle persis dari referensi desain Anda
function SectionTitle({ icon: Icon, title, description }) {
    return (
        <div className="mb-5 flex items-start gap-3 border-b border-neutral-100 pb-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <h2 className="font-semibold text-neutral-900">{title}</h2>
                <p className="mt-0.5 text-sm text-neutral-500">{description}</p>
            </div>
        </div>
    );
}

// Fungsi helper untuk memformat tanggal
// 1. Initialize the formatter once outside the function for better performance
const idFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatDate(date) {
    // 2. Safely check for null/undefined/empty string, but allow 0
    if (date == null || date === "") return "—";

    const parsedDate = new Date(date);

    // 3. Ensure the parsed date is actually a valid time value before formatting
    if (isNaN(parsedDate.getTime())) return "—";

    return idFormatter.format(parsedDate);
}

// Komponen penampil data profil
function ProfileField({ label, value, colSpan = 1 }) {
    return (
        <div
            className={`rounded-xl bg-neutral-50 capitalize p-4 border border-neutral-100 ${colSpan > 1 ? `sm:col-span-${colSpan}` : ""}`}
        >
            <p className="text-xs font-medium text-neutral-500 mb-1">{label}</p>
            <p className="text-sm font-semibold text-neutral-900">
                {value || "—"}
            </p>
        </div>
    );
}

function telpNum(value){
    return value ? (value.trim().match(/./))?.join('-') : '';
}

export default function ProfilePage({ auth }) {
    const user = auth?.user ?? {};

    const { data, setData, put, processing, errors, reset } = useForm({
        name: user.name,
        religion: user.religion,
        gender: user.gender,
        address: user.address,
        marriage_status: user.marriage_status,
        worship_visit: user.worship_visit,
        birth_date: user.birth_date,
        num_tlp: user.num_tlp,
        password: '',
        signature: user.signature_link,
    });
    const [selected, setSelected] = useState("");

    console.log(telpNum("1324567"));

    const getGoogleDriveId = (url = "") => {
        const match = url.match(/\/d\/([^/]+)|[?&]id=([^&]+)/);     

        return match?.[1] || match?.[2] || null;
    };

    const driveId = getGoogleDriveId(user.signature_link);

    const thumbnailUrl = driveId
        ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`
        : "/images/pdf-placeholder.png";

    // 1. State untuk mengontrol visibilitas password
    const [showPassword, setShowPassword] = useState({
        new: false,
        confirm: false,
    });

    // 2. Logika validasi password secara real-time
    const passwordValue = (data.password);
    const passwordsMatch =
        passwordValue === data.password_confirmation;

    // Cek apakah form boleh disubmit
    const isFormValid =
        passwordsMatch &&
        data.password?.length > 0;

    const religions = [
        'Islam',
        'Katolik',
        'Protestan',
        'Hindu',
        'Buddha',
        'Konghucu',
    ]

    function updateSignature(event) {
        router.put("/profile/updateSignature", data, {
            onSuccess: () => {
                reset();
                setSelected("");
                toast.success('Tanda tangan berhasil diupdate.')
            },
            onError: (errors) => toast.error(
                errors.from ??
                Object.values(errors)[0] ??
                "Tanda tangan gagal diupdate."
            )
        });
    }

    function updatePassword(event) {
        router.put("/profile/updatePassword", data, {
            onSuccess: () => {
                reset();
                setSelected("");
                toast.success("Password berhasil diupdate.");
            },
            onError: (errors) =>
                toast.error(
                    errors.from ??
                        Object.values(errors)[0] ??
                        "Password gagal diupdate.",
                ),
        });
    }
    
    function updatePassword(event) {
        router.put("/profile/updateInformation", data, {
            onSuccess: () => {
                reset();
                setSelected("");
                toast.success("Informasi user berhasil diupdate.");
            },
            onError: (errors) =>
                toast.error(
                    errors.from ??
                        Object.values(errors)[0] ??
                        "Informasi user gagal diupdate.",
                ),
        });
    }

    console.log(data, user)

    return (
        <AuthenticatedLayout user={user}>
            <Head title="Profil Karyawan" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-5xl space-y-6 py-8">
                    {/* HERO BANNER (Mengikuti gaya desain PermissionRequest) */}
                    <div className="overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                        <div className="relative px-6 py-7 sm:px-8 sm:py-10">
                            {/* Efek Blur Dekoratif */}
                            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl" />
                            <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl" />

                            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-5">
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/10 bg-white/5 backdrop-blur-sm">
                                        <User className="h-10 w-10 text-white/80" />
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
                                            {user.name}
                                        </h1>
                                        <p className="mt-1 flex items-center gap-2 text-sm capitalize text-white/70">
                                            <BriefcaseBusiness className="h-4 w-4" />
                                            {user.position_name} •{" "}
                                            {user.division}
                                        </p>
                                    </div>
                                </div>

                                {/* Status Cuti Card */}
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
                        {/* KONTEN UTAMA */}
                        <div className="space-y-6">
                            {/* SECTION: INFORMASI PEKERJAAN */}
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={Building2}
                                    title="Informasi Pekerjaan"
                                    description="Detail penempatan, hierarki, dan status karyawan di perusahaan."
                                />

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <ProfileField
                                        label="Nomor Induk Karyawan (NIK)"
                                        value={user.nik}
                                    />
                                    <ProfileField
                                        label="Status Karyawan"
                                        value={
                                            user.is_active
                                                ? "Aktif"
                                                : "Non-Aktif"
                                        }
                                    />
                                    <ProfileField
                                        label="Jabatan"
                                        className
                                        value={user.position_name}
                                    />
                                    <ProfileField
                                        label="Divisi"
                                        value={user.division}
                                    />
                                    <ProfileField
                                        label="Hierarki / Level"
                                        value={user.hierarchy}
                                    />
                                    <ProfileField
                                        label="Kantor Penempatan"
                                        value={user.office}
                                    />
                                    <ProfileField
                                        label="Tanggal Bergabung"
                                        value={formatDate(user.date_of_entry)}
                                    />
                                    <ProfileField
                                        label="Status Block Leave"
                                        value={
                                            user.blockleave_status
                                                ? "Berhak / Aktif"
                                                : "Tidak Berhak / Belum Memenuhi"
                                        }
                                    />
                                </div>
                            </section>

                            {/* SECTION: INFORMASI PRIBADI */}
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-5 flex items-start gap-3 border-b border-neutral-100 justify-between pb-4">
                                    <div className="flex gap-3">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#484D91]/10 text-[#484D91]">
                                            <CircleUserRound className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h2 className="font-semibold text-neutral-900">
                                                Informasi Pribadi
                                            </h2>
                                            <p className="mt-0.5 text-sm text-neutral-500">
                                                Data personal, kontak, dan
                                                alamat domisili.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() =>
                                            setSelected("user_information")
                                        }
                                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl "
                                    >
                                        <Edit3 className="w-5 h-5 text-black/60 hover:text-black" />
                                    </button>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <ProfileField
                                        label="Jenis Kelamin"
                                        value={
                                            user.gender === "L"
                                                ? "Laki-laki"
                                                : user.gender === "P"
                                                  ? "Perempuan"
                                                  : user.gender
                                        }
                                    />
                                    <ProfileField
                                        label="Agama"
                                        value={user.religion}
                                    />
                                    <ProfileField
                                        label="Tanggal Lahir"
                                        value={formatDate(user.birth_date)}
                                    />
                                    <ProfileField
                                        label="Status Pernikahan"
                                        value={user.marriage_status}
                                    />
                                    <ProfileField
                                        label="Kunjungan Ibadah (Hak)"
                                        value={user.worship_visit}
                                    />
                                    <ProfileField
                                        label="Nomor Telepon"
                                        value={user.num_tlp}
                                    />
                                    <div className="sm:col-span-2">
                                        <ProfileField
                                            label="Alamat Domisili"
                                            value={user.address}
                                            colSpan={2}
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* SIDEBAR / AKSI */}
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
                                    memperbarui password secara berkala dan
                                    tidak membagikannya kepada siapa pun.
                                </p>

                                <button
                                    onClick={() => setSelected("password")}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#484D91] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#484D91]/20 transition hover:bg-[#3B407E]"
                                >
                                    <KeyRound className="h-4 w-4" />
                                    Ubah Password
                                </button>
                            </div>

                            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2 justify-between">
                                    <div className="flex gap-2">
                                        <Signature className="h-5 w-5 text-neutral-700" />
                                        <h2 className="font-semibold text-neutral-900">
                                            Tanda Tangan
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => setSelected("signature")}
                                        className=""
                                    >
                                        <Edit3 className="w-4 h-4 text-black/50 hover:text-black" />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-3">
                                    <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3">
                                        <div className="relative w-full h-full overflow-hidden bg-neutral-100">
                                            <img
                                                src={thumbnailUrl}
                                                alt={`Preview Tanda Tangan`}
                                                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                                            />

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                                            <span className="absolute left-4 top-4 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 shadow-sm">
                                                JPG
                                            </span>

                                            <a
                                                href={user.signature_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="absolute inset-0"
                                                aria-label={`Buka Tanda Tangan`}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {selected === "signature" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelected("");
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="approval-dialog-title"
                        className="max-h-[60vh] w-full max-w-xl min-h-[30vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                                    Tanda Tangan
                                </p>
                                <h2
                                    id="approval-dialog-title"
                                    className="mt-1 text-xl font-bold capitalize"
                                >
                                    Link Drive Tanda Tangan
                                </h2>

                                <p className="text-xs text-black/60">
                                    Lorem ipsum, dolor sit amet consectetur
                                    adipisicing elit. Dolore ipsa doloribus,
                                    tempora a reiciendis quo doloremque
                                    perspiciatis ipsum delectus incidunt ratione
                                    quis dolorum earum optio fugit numquam
                                    tempore, nobis atque.
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Tutup"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div>
                            <input
                                type="text"
                                onChange={(e) =>
                                    setData("signature", e.target.value)
                                }
                                value={data.signature}
                                className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                            />
                        </div>
                        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => updateSignature()}
                                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                            >
                                Buat perubahan
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {selected === "password" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelected("");
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="password-dialog-title"
                        className="max-h-[85vh] w-full max-w-xl min-h-[30vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                                    Keamanan
                                </p>
                                <h2
                                    id="password-dialog-title"
                                    className="mt-1 text-xl font-bold capitalize"
                                >
                                    Ubah Password
                                </h2>

                                <p className="mt-1 text-xs text-black/60">
                                    Silakan masukkan password lama Anda dan
                                    tentukan password baru untuk memperbarui
                                    keamanan akun.
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Tutup"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-6 space-y-4">
                            {/* New Password Field */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Password Baru
                                </label>
                                <div className="relative">
                                    <input
                                        type={
                                            showPassword.new
                                                ? "text"
                                                : "password"
                                        }
                                        onChange={(e) =>
                                            setData("password", e.target.value)
                                        }
                                        value={data.password || ""}
                                        placeholder="Masukkan password baru"
                                        className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 pr-12 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => ({
                                                ...prev,
                                                new: !prev.new,
                                            }))
                                        }
                                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                                    >
                                        {showPassword.new ? (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                                                />
                                            </svg>
                                        ) : (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                                                />
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm New Password Field */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Konfirmasi Password Baru
                                </label>
                                <div className="relative">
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
                                        value={data.password_confirmation || ""}
                                        placeholder="Ulangi password baru"
                                        className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 pr-12 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => ({
                                                ...prev,
                                                confirm: !prev.confirm,
                                            }))
                                        }
                                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                                    >
                                        {showPassword.confirm ? (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                                                />
                                            </svg>
                                        ) : (
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                                                />
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {/* Feedback Match Passwords */}
                                {data.password_confirmation && (
                                    <p
                                        className={`mt-1.5 text-xs ${passwordsMatch ? "text-emerald-600" : "text-red-500"}`}
                                    >
                                        {passwordsMatch
                                            ? "✓ Password cocok"
                                            : "✕ Password tidak cocok"}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={!isFormValid}
                                onClick={() => updatePassword()}
                                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Simpan Password
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {selected === "user_information" && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelected("");
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="user-info-dialog-title"
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                                    Profil
                                </p>
                                <h2
                                    id="user-info-dialog-title"
                                    className="mt-1 text-xl font-bold capitalize"
                                >
                                    Informasi Pribadi
                                </h2>

                                <p className="mt-1 text-xs text-black/60">
                                    Data personal, kontak, dan alamat domisili.
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Tutup"
                                onClick={() => setSelected("")}
                                className="rounded-lg px-2 text-2xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Jenis Kelamin */}
                            <div>
                                <DropdownString
                                    label={"Jenis Kelamin"}
                                    list={["Pria", "Wanita"]}
                                    data={data.gender}
                                    setData={(value) =>
                                        setData("gender", value)
                                    }
                                    errors={errors.gender}
                                    inputClass="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    placeholder={"Pilih Jenis Kelamin"}
                                    required={true}
                                />
                            </div>

                            {/* Agama */}
                            <div>
                                <DropdownString
                                    label={"Agama"}
                                    list={religions}
                                    data={data.religion}
                                    setData={(value) =>
                                        setData("religion", value)
                                    }
                                    errors={errors.religion}
                                    inputClass="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    placeholder={"Pilih Agama"}
                                    required={true}
                                />
                            </div>

                            {/* Tanggal Lahir */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Tanggal Lahir
                                </label>
                                <input
                                    type="date"
                                    onChange={(e) =>
                                        setData("birth_date", e.target.value)
                                    }
                                    value={data.birth_date || ""}
                                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                />
                            </div>

                            {/* Status Pernikahan */}
                            <div>
                                <DropdownString
                                    label={"Status Pernikahan"}
                                    list={[
                                        "belum menikah",
                                        "menikah",
                                        "cerai hidup",
                                        "cerai mati",
                                    ]}
                                    data={data.marriage_status}
                                    setData={(value) =>
                                        setData("marriage_status", value)
                                    }
                                    errors={errors.marriage_status}
                                    inputClass="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    placeholder={"Pilih Agama"}
                                    required={true}
                                />
                            </div>

                            {/* Kunjungan Ibadah (Hak) */}
                            <div>
                                <DropdownString
                                    label={"Worship Visit"}
                                    list={['Belum Pernah', 'Pernah']}
                                    data={data.worship_visit}
                                    setData={(value) =>
                                        setData("worship_visit", value)
                                    }
                                    errors={errors.worship_visit}
                                    inputClass="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                    placeholder={"Pilih Agama"}
                                    required={true}
                                />
                            </div>

                            {/* Nomor Telepon */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Nomor Telepon
                                </label>
                                <input
                                    type="tel"
                                    onChange={(e) =>
                                        setData("num_tlp", e.target.value)
                                    }
                                    value={data.num_tlp || ""}
                                    placeholder="Contoh: 082372808471"
                                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                />
                            </div>

                            {/* Alamat Domisili */}
                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Alamat Domisili
                                </label>
                                <textarea
                                    rows={3}
                                    onChange={(e) =>
                                        setData("address", e.target.value)
                                    }
                                    value={data.address || ""}
                                    placeholder="Masukkan alamat domisili lengkap"
                                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setSelected("")}
                                className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={() => updateInformation()}
                                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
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
