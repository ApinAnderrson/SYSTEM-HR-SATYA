import AvatarDisplay from "@/Components/reusable/Avatar";
import { DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import {
    BriefcaseBusiness,
    Building2,
    ChevronLeft,
    ChevronRight,
    GraduationCap,
    HeartHandshake,
    IdCard,
    LockKeyhole,
    MapPin,
    Phone,
    PhoneCall,
    Save,
    ShieldCheck,
    Signature,
    UserRound,
    Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// Tabs updated for standard English field references
const formCards = [
    {
        id: "employment",
        label: "Pekerjaan",
        description: "NIP, posisi, departemen & nomor ekstensi",
        icon: Building2,
    },
    {
        id: "personal",
        label: "Biodata & Studi",
        description: "Tempat lahir, agama & riwayat pendidikan",
        icon: GraduationCap,
    },
    {
        id: "legal",
        label: "Identitas & Pajak",
        description: "KTP, KK, masa berlaku & NPWP",
        icon: IdCard,
    },
    {
        id: "contact",
        label: "Kontak & Alamat",
        description: "WhatsApp, email, telepon & domisili",
        icon: PhoneCall,
    },
    {
        id: "family",
        label: "Data Keluarga",
        description: "Orang tua kandung, pasangan & anak",
        icon: Users,
    },
];

const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/15 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500";

const textareaClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/15";

function Field({
    label,
    name,
    value,
    onChange,
    error,
    type = "text",
    placeholder,
    required = false,
    disabled = false,
    min,
    step,
    className
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="block text-sm font-medium text-neutral-800"
            >
                {label} {required && <span className="text-rose-500">*</span>}
            </label>
            <input
                id={name}
                name={name}
                type={type}
                value={value ?? ""}
                onChange={(e) => onChange(name, e.target.value)}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                min={min}
                step={step}
                className={`${inputClass} ${className} ${
                    error
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10"
                        : ""
                }`}
            />
            {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function SectionHeading({ title, description }) {
    return (
        <div className="mb-5 border-b border-neutral-100 pb-4">
            <h3 className="text-base font-semibold text-neutral-900">
                {title}
            </h3>
            <p className="mt-1 text-sm text-neutral-500">{description}</p>
        </div>
    );
}

export default function UserProfile({
    auth,
    user = auth?.user,
    updateUrl = route("profile.update"),
}) {
    const [currentStep, setCurrentStep] = useState(0);

    const { data, setData, post, processing, errors, recentlySuccessful } =
        useForm({
            // Card 1: Employment
            nip: user?.nik ?? "",
            full_name: user?.name ?? "",
            position: user?.position_name ?? "",
            extension_number: "",
            department: user?.division ?? "",
            date_joined: user?.date_of_entry ?? "",
            is_active: String(user?.is_active ?? "1"),

            // Card 2: Personal & Education
            place_of_birth: "",
            date_of_birth: user?.birth_date ?? "",
            religion: user?.religion ?? "",
            gender: user?.gender ?? "",
            blood_type: "",
            highest_education: "",
            current_education: "",
            university_name: "",
            major: "",

            // Card 3: Identity & Tax
            family_card_number: "",
            national_id_number: "",
            id_card_expiry_date: "",
            tax_id_number: "",

            // Card 4: Contact & Domicile
            whatsapp_number: user?.num_tlp ?? "",
            email: user?.email ?? "",
            home_phone: user?.home_phone ?? "",
            phone_number: user?.num_tlp ?? "",
            domicile_address: user?.address ?? "",
            subdistrict: "",
            district: "",
            signature_link: user?.signature_link ?? "",
            password: "",

            // Card 5: Family Data
            mother_name: "",
            father_name: "",
            marital_status: "",
            number_of_children: 0,
            spouse_name: "",
            spouse_birth_date: "",
            child_1_name: "",
            child_1_date_of_birth: "",
            child_2_name: "",
            child_2_date_of_birth: "",
            child_3_name: "",
            child_3_date_of_birth: "",
        });

    const change = (name, value) => setData(name, value);

    function submit(e) {
        e.preventDefault();

        post(route("nominative.complete.createUpdate", user.id), {
            preserveScroll: true,
            onSuccess: () => {
                setData("password", "");
                toast.success("Profil berhasil diperbarui.");
            },
            onError: () =>
                toast.error("Periksa kembali data yang belum valid."),
        });
    }

    const nextStep = () => {
        if (currentStep < formCards.length - 1)
            setCurrentStep((prev) => prev + 1);
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep((prev) => prev - 1);
    };

    const initials = (data.full_name || "U")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

    return (
        <>
            <Head title="User Profile Form" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <div className="mb-7">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                        <UserRound className="h-4 w-4" />
                        Pengaturan Akun & Pegawai
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                        User Profile
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        Kelola data kepegawaian, biodata, legalitas, domisili,
                        dan keluarga.
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
                    {/* ASIDE: RINGKASAN PROFIL */}
                    <aside className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <div className="h-24 bg-gradient-to-r from-[#282B64] to-[#484D91]" />
                        <div className="px-5 pb-5">
                            <div className="-mt-11 grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-indigo-50 text-2xl font-bold text-[#282B64] shadow-sm">
                                <img
                                    src={`https://api.dicebear.com/10.x/big-smile/svg?hairColorFill=linear&seed=${data.full_name}`}
                                    alt={`Avatar ${data.full_name}`}
                                    className="h-10 w-10 shrink-0 rounded-xl object-cover"
                                />
                            </div>
                            <h2 className="mt-3 break-words capitalize text-lg font-bold text-neutral-900">
                                {data.full_name || "Nama Pengguna"}
                            </h2>
                            <p className="mt-0.5 text-sm text-neutral-500">
                                {data.position || "Posisi belum diatur"}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                        String(data.is_active) === "1"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-neutral-100 text-neutral-600"
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    {String(data.is_active) === "1"
                                        ? "Aktif"
                                        : "Tidak Aktif"}
                                </span>
                            </div>

                            <div className="mt-5 space-y-3 border-t border-neutral-100 pt-4 text-sm">
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <BriefcaseBusiness className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span>
                                        {data.department ||
                                            "Departemen belum diatur"}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span>
                                        {data.whatsapp_number ||
                                            data.phone_number ||
                                            "Nomor telepon belum diatur"}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span className="line-clamp-2">
                                        {data.domicile_address ||
                                            "Alamat belum diatur"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* FORM DENGAN NAVIGASI PER KARTU (STEP) */}
                    <section className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <div className="border-b border-neutral-200 px-5 py-5 sm:px-7">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-neutral-900">
                                        {formCards[currentStep].label}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-neutral-500">
                                        {formCards[currentStep].description}
                                    </p>
                                </div>
                                <span className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">
                                    Kartu {currentStep + 1} dari{" "}
                                    {formCards.length}
                                </span>
                            </div>
                        </div>

                        {/* STEP PILLS TAB */}
                        <div className="border-b border-neutral-200 px-4 sm:px-7">
                            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar">
                                {formCards.map((card, index) => {
                                    const TabIcon = card.icon;
                                    const isCurrent = currentStep === index;
                                    return (
                                        <button
                                            key={card.id}
                                            type="button"
                                            onClick={() =>
                                                setCurrentStep(index)
                                            }
                                            className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                                isCurrent
                                                    ? "bg-[#282B64] text-white shadow-sm"
                                                    : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                                            }`}
                                        >
                                            <TabIcon className="h-3.5 w-3.5" />
                                            {card.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <form onSubmit={submit}>
                            <div className="min-h-[260px] px-5 py-6 sm:px-7">
                                {/* CARD 0: KEPEGAWAIAN */}
                                {currentStep === 0 && (
                                    <div className="space-y-6">
                                        <SectionHeading
                                            title="Informasi Kepegawaian & Akses"
                                            description="Detail penempatan, unit kerja, hierarki, dan nomor ekstensi."
                                        />
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field
                                                label="NIP"
                                                name="nip"
                                                value={data.nip}
                                                onChange={change}
                                                error={errors.nip}
                                                placeholder="Masukkan NIP / NIK"
                                                required
                                            />
                                            <Field
                                                label="Nama Pegawai"
                                                name="full_name"
                                                value={data.full_name}
                                                onChange={change}
                                                error={errors.full_name}
                                                placeholder="Nama pegawai lengkap"
                                                required
                                                className={"capitalize"}
                                            />
                                            <Field
                                                label="Jabatan"
                                                name="position"
                                                value={data.position}
                                                onChange={change}
                                                error={errors.position}
                                                placeholder="Contoh: Staff IT / Supervisor"
                                            />
                                            <Field
                                                label="Nomor Extention"
                                                name="extension_number"
                                                value={data.extension_number}
                                                onChange={change}
                                                error={errors.extension_number}
                                                placeholder="Contoh: 104 / 202"
                                            />
                                            <Field
                                                label="Departemen"
                                                name="department"
                                                value={data.department}
                                                onChange={change}
                                                error={errors.department}
                                                placeholder="Contoh: Operasional / IT"
                                            />
                                            <Field
                                                label="Tanggal Masuk"
                                                name="date_joined"
                                                value={data.date_joined}
                                                onChange={change}
                                                error={errors.date_joined}
                                                type="date"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* CARD 1: BIODATA & PENDIDIKAN */}
                                {currentStep === 1 && (
                                    <div className="space-y-6">
                                        <SectionHeading
                                            title="Biodata & Riwayat Studi"
                                            description="Tempat tanggal lahir, jenis kelamin, agama, dan pendidikan."
                                        />
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field
                                                label="Tempat Lahir"
                                                name="place_of_birth"
                                                value={data.place_of_birth}
                                                onChange={change}
                                                error={errors.place_of_birth}
                                                placeholder="Kota kelahiran"
                                            />
                                            <Field
                                                label="Tanggal Lahir"
                                                name="date_of_birth"
                                                value={data.date_of_birth}
                                                onChange={change}
                                                error={errors.date_of_birth}
                                                type="date"
                                            />
                                            <DropdownString
                                                label="Jenis Kelamin"
                                                name="gender"
                                                data={
                                                    data.gender === "male"
                                                        ? "Laki-laki"
                                                        : data.gender ===
                                                            "female"
                                                          ? "Perempuan"
                                                          : data.gender
                                                }
                                                setData={(val) =>
                                                    setData(
                                                        "gender",
                                                        val === "Laki-laki"
                                                            ? "male"
                                                            : val ===
                                                                "Perempuan"
                                                              ? "female"
                                                              : val,
                                                    )
                                                }
                                                error={errors.gender}
                                                list={[
                                                    "Laki-laki",
                                                    "Perempuan",
                                                ]}
                                            />
                                            <DropdownString
                                                label="Agama"
                                                name="religion"
                                                data={data.religion}
                                                setData={(val) =>
                                                    setData("religion", val)
                                                }
                                                error={errors.religion}
                                                list={[
                                                    "Islam",
                                                    "Kristen",
                                                    "Katolik",
                                                    "Hindu",
                                                    "Buddha",
                                                    "Konghucu",
                                                ]}
                                            />
                                            <Field
                                                label="Golongan Darah"
                                                name="blood_type"
                                                value={data.blood_type}
                                                onChange={change}
                                                error={errors.blood_type}
                                                placeholder="A / B / AB / O"
                                            />
                                            <Field
                                                label="Pendidikan Terakhir"
                                                name="highest_education"
                                                value={data.highest_education}
                                                onChange={change}
                                                error={errors.highest_education}
                                                placeholder="Contoh: SMA / D3 / S1"
                                            />
                                            <Field
                                                label="Pendidikan Berjalan"
                                                name="current_education"
                                                value={data.current_education}
                                                onChange={change}
                                                error={errors.current_education}
                                                placeholder="Kosongkan jika tidak ada"
                                            />
                                            <Field
                                                label="Nama Universitas"
                                                name="university_name"
                                                value={data.university_name}
                                                onChange={change}
                                                error={errors.university_name}
                                                placeholder="Nama institusi pendidikan"
                                            />
                                            <div className="sm:col-span-2">
                                                <Field
                                                    label="Jurusan"
                                                    name="major"
                                                    value={data.major}
                                                    onChange={change}
                                                    error={errors.major}
                                                    placeholder="Nama program studi / jurusan"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* CARD 2: IDENTITAS & LEGALITAS */}
                                {currentStep === 2 && (
                                    <div className="space-y-6">
                                        <SectionHeading
                                            title="Dokumen Identitas & Perpajakan"
                                            description="Nomor Kartu Keluarga, NIK KTP, masa berlaku, dan NPWP."
                                        />
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field
                                                label="Nomor KK"
                                                name="family_card_number"
                                                value={data.family_card_number}
                                                onChange={change}
                                                error={
                                                    errors.family_card_number
                                                }
                                                placeholder="16 digit nomor KK"
                                            />
                                            <Field
                                                label="Nomor KTP"
                                                name="national_id_number"
                                                value={data.national_id_number}
                                                onChange={change}
                                                error={
                                                    errors.national_id_number
                                                }
                                                placeholder="16 digit NIK KTP"
                                            />
                                            <Field
                                                label="Berlaku Sampai dengan"
                                                name="id_card_expiry_date"
                                                type="text"
                                                value={data.id_card_expiry_date}
                                                onChange={change}
                                                error={
                                                    errors.id_card_expiry_date
                                                }
                                            />
                                            <Field
                                                label="No. NPWP"
                                                name="tax_id_number"
                                                value={data.tax_id_number}
                                                onChange={change}
                                                error={errors.tax_id_number}
                                                placeholder="Nomor Pokok Wajib Pajak"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* CARD 3: KONTAK & DOMISILI */}
                                {currentStep === 3 && (
                                    <div className="space-y-6">
                                        <SectionHeading
                                            title="Kontak, Domisili & Tanda Tangan"
                                            description="Saluran komunikasi, alamat tinggal, serta berkas tanda tangan."
                                        />
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field
                                                label="Nomor Whatsapp*"
                                                name="whatsapp_number"
                                                value={data.whatsapp_number}
                                                onChange={change}
                                                error={errors.whatsapp_number}
                                                placeholder="Contoh: 081234567890"
                                                required
                                            />
                                            <Field
                                                label="Email Address"
                                                name="email"
                                                type="email"
                                                value={data.email}
                                                onChange={change}
                                                error={errors.email}
                                                placeholder="nama@email.com"
                                                required
                                            />
                                            <Field
                                                label="Nomor Handphone"
                                                name="phone_number"
                                                value={data.phone_number}
                                                onChange={change}
                                                error={errors.phone_number}
                                                placeholder="Nomor ponsel aktif"
                                            />
                                            <Field
                                                label="Telepon Rumah"
                                                name="home_phone"
                                                value={data.home_phone}
                                                onChange={change}
                                                error={errors.home_phone}
                                                placeholder="Nomor telepon rumah / kabel"
                                            />
                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor="domicile_address"
                                                    className="block text-sm font-medium text-neutral-800"
                                                >
                                                    Alamat Domisili
                                                </label>
                                                <textarea
                                                    id="domicile_address"
                                                    rows={3}
                                                    value={
                                                        data.domicile_address
                                                    }
                                                    onChange={(e) =>
                                                        change(
                                                            "domicile_address",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Nama jalan, RT/RW, nomor rumah"
                                                    className={textareaClass}
                                                />
                                                {errors.domicile_address && (
                                                    <p className="mt-1 text-xs text-rose-600">
                                                        {
                                                            errors.domicile_address
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <Field
                                                label="Kelurahan Domisili"
                                                name="subdistrict"
                                                value={data.subdistrict}
                                                onChange={change}
                                                error={errors.subdistrict}
                                                placeholder="Kelurahan / Desa"
                                            />
                                            <Field
                                                label="Kecamatan Domisili"
                                                name="district"
                                                value={data.district}
                                                onChange={change}
                                                error={errors.district}
                                                placeholder="Kecamatan"
                                            />

                                            <div className="sm:col-span-2 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                                                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-600">
                                                    <Signature className="h-4 w-4 text-[#484D91]" />
                                                    Tanda Tangan Digital
                                                </div>
                                                <Field
                                                    label="Link Tanda Tangan (Google Drive)"
                                                    name="signature_link"
                                                    value={data.signature_link}
                                                    onChange={change}
                                                    error={
                                                        errors.signature_link
                                                    }
                                                    type="url"
                                                    placeholder="https://drive.google.com/file/d/..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* CARD 4: DATA KELUARGA */}
                                {currentStep === 4 && (
                                    <div className="space-y-6">
                                        <SectionHeading
                                            title="Data Keluarga"
                                            description="Informasi orang tua kandung, pasangan hidup, dan anak."
                                        />
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field
                                                label="Nama Ibu Kandung"
                                                name="mother_name"
                                                value={data.mother_name}
                                                onChange={change}
                                                error={errors.mother_name}
                                                placeholder="Nama ibu kandung"
                                            />
                                            <Field
                                                label="Nama Bapak Kandung"
                                                name="father_name"
                                                value={data.father_name}
                                                onChange={change}
                                                error={errors.father_name}
                                                placeholder="Nama bapak kandung"
                                            />
                                            <DropdownString
                                                label="Status Perkawinan"
                                                name="marital_status"
                                                data={
                                                    data.marital_status
                                                }
                                                setData={(val) => {
                                                    setData(
                                                        "marital_status",
                                                        val
                                                    );
                                                }}
                                                error={errors.marital_status}
                                                list={[
                                                    "Belum Menikah",
                                                    "Menikah",
                                                    "Cerai Hidup",
                                                    "Cerai Mati",
                                                ]}
                                            />
                                            <Field
                                                label="Jumlah Anak"
                                                name="number_of_children"
                                                type="number"
                                                min="0"
                                                value={data.number_of_children}
                                                onChange={change}
                                                error={
                                                    errors.number_of_children
                                                }
                                                placeholder="0"
                                            />
                                            <Field
                                                label="Nama Istri / Suami"
                                                name="spouse_name"
                                                value={data.spouse_name}
                                                onChange={change}
                                                error={errors.spouse_name}
                                                placeholder="Nama pasangan"
                                            />
                                            <Field
                                                label="Tgl Lahir Istri / Suami"
                                                name="spouse_birth_date"
                                                type="date"
                                                value={data.spouse_birth_date}
                                                onChange={change}
                                                error={errors.spouse_birth_date}
                                            />
                                            <Field
                                                label="Nama Anak Ke-1"
                                                name="child_1_name"
                                                value={data.child_1_name}
                                                onChange={change}
                                                error={errors.child_1_name}
                                                placeholder="Nama anak ke-1"
                                            />
                                            <Field
                                                label="Tgl Lahir Anak Ke-1"
                                                name="child_1_date_of_birth"
                                                type="date"
                                                value={
                                                    data.child_1_date_of_birth
                                                }
                                                onChange={change}
                                                error={
                                                    errors.child_1_date_of_birth
                                                }
                                            />
                                            <Field
                                                label="Nama Anak Ke-2"
                                                name="child_2_name"
                                                value={data.child_2_name}
                                                onChange={change}
                                                error={errors.child_2_name}
                                                placeholder="Nama anak ke-2"
                                            />
                                            <Field
                                                label="Tgl Lahir Anak Ke-2"
                                                name="child_2_date_of_birth"
                                                type="date"
                                                value={
                                                    data.child_2_date_of_birth
                                                }
                                                onChange={change}
                                                error={
                                                    errors.child_2_date_of_birth
                                                }
                                            />
                                            <Field
                                                label="Nama Anak Ke-3"
                                                name="child_3_name"
                                                value={data.child_3_name}
                                                onChange={change}
                                                error={errors.child_3_name}
                                                placeholder="Nama anak ke-3"
                                            />
                                            <Field
                                                label="Tgl Lahir Anak Ke-3"
                                                name="child_3_date_of_birth"
                                                type="date"
                                                value={
                                                    data.child_3_date_of_birth
                                                }
                                                onChange={change}
                                                error={
                                                    errors.child_3_date_of_birth
                                                }
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* FOOTER NAVIGASI KARTU: KEMBALI, NEXT, ATAU SUBMIT */}
                            <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 bg-neutral-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                                <p className="text-xs text-neutral-500">
                                    <span className="text-rose-500">*</span>{" "}
                                    Wajib diisi sesuai format data.
                                    {recentlySuccessful && (
                                        <span className="ml-2 font-medium text-emerald-600">
                                            Perubahan tersimpan.
                                        </span>
                                    )}
                                </p>
                                <div className="flex items-center justify-end gap-2">
                                    {currentStep > 0 && (
                                        <button
                                            type="button"
                                            onClick={prevStep}
                                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                            Kembali
                                        </button>
                                    )}

                                    {currentStep < formCards.length - 1 ? (
                                        <button
                                            key={"next"}
                                            type="button"
                                            onClick={nextStep}
                                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white transition hover:bg-[#1f2255]"
                                        >
                                            Selanjutnya
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <button
                                            key={"submit"}
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing
                                                ? "Menyimpan..."
                                                : "Simpan Semua Data"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </section>
                </div>
            </div>
        </>
    );
}
