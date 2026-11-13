import { DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm } from "@inertiajs/react";
import {
    UserRound,
    ShieldCheck,
    BriefcaseBusiness,
    Save,
    LockKeyhole,
    CalendarDays,
    Phone,
    MapPin,
    Building2,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const tabs = [
    { id: "account", label: "Akun & Kontak", description: "Informasi akun dan akses", icon: ShieldCheck },
    { id: "personal", label: "Data Pribadi", description: "Identitas dan informasi pribadi", icon: UserRound },
    // { id: "employment", label: "Pekerjaan", description: "Jabatan dan administrasi", icon: BriefcaseBusiness },
];

const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/15 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500";

const textareaClass =
    "mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-2 focus:ring-[#484D91]/15";

function Field({ label, name, value, onChange, error, type = "text", placeholder, required = false, disabled = false, min, step }) {
    return (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-neutral-800">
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
                className={`${inputClass} ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""}`}
            />
            {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function SelectField({ label, name, value, onChange, error, options, placeholder = "Pilih..." }) {
    return (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-neutral-700">{label}</label>
            <select
                id={name}
                name={name}
                value={value ?? ""}
                onChange={(e) => onChange(name, e.target.value)}
                className={`${inputClass} ${error ? "border-rose-400" : ""}`}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value ?? option} value={option.value ?? option}>
                        {option.label ?? option}
                    </option>
                ))}
            </select>
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function SectionHeading({ title, description }) {
    return (
        <div className="mb-5 border-b border-neutral-100 pb-4">
            <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
            <p className="mt-1 text-sm text-neutral-500">{description}</p>
        </div>
    );
}

export default function UserProfile({ auth, user = auth?.user, updateUrl = route("profile.update") }) {
    const [activeTab, setActiveTab] = useState("account");

    const { data, setData, put, processing, errors, recentlySuccessful } = useForm({
        nik: user?.nik ?? "",
        is_active: String(user?.is_active ?? "1"),
        name: user?.name ?? "",
        religion: user?.religion ?? "",
        gender: user?.gender ?? "",
        office: user?.office ?? "",
        hierarchy: user?.hierarchy ?? "",
        position_name: user?.position_name ?? "",
        division: user?.division ?? "",
        address: user?.address ?? "",
        birth_date: user?.birth_date ? String(user.birth_date).slice(0, 10) : "",
        date_of_entry: user?.date_of_entry ? String(user.date_of_entry).slice(0, 10) : "",
        remaining_annual_leave: user?.remaining_annual_leave ?? 0,
        blockleave_status: user?.blockleave_status ?? "",
        // Password sengaja kosong: password lama tidak boleh dikirim kembali ke form.
        password: "",
        signature_link: user?.signature_link ?? "",
        num_tlp: user?.num_tlp ?? "",
        email: user?.email ?? "",
    });

    const change = (name, value) => setData(name, value);

    function submit(e) {
        e.preventDefault();
        const userId = user.id

        console.log("FORMSUBMITTED!")
        if(user.update_nominatif === 0) {
            put(route("profile.complete.update", user.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setData("password", "");
                    toast.success("Profil berhasil diperbarui.");
                },
                onError: () =>
                    toast.error("Periksa kembali data yang belum valid."),
            });
        } else{
            put(route('profile.complete.update', user.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setData("password", "");
                    toast.success("Profil berhasil diperbarui.");
                },
                onError: () => toast.error("Periksa kembali data yang belum valid."),
            });
        }
    }

    const initials = (data.name || "U")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

    return (
        <>
            {/* // <AuthenticatedLayout user{auth.user}> */}
            <Head title="User Profile" />

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
                <div className="mb-7">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#484D91]">
                        <UserRound className="h-4 w-4" />
                        Pengaturan Akun
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                        User Profile
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        Kelola informasi akun, data pribadi, dan informasi
                        pekerjaan Anda.
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
                    {/* Profile summary */}
                    <aside className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <div className="h-24 bg-gradient-to-r from-[#282B64] to-[#484D91]" />
                        <div className="px-5 pb-5">
                            <div className="-mt-11 grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-indigo-50 text-2xl font-bold text-[#282B64] shadow-sm">
                                {initials || "U"}
                            </div>
                            <h2 className="mt-3 break-words text-lg font-bold text-neutral-900">
                                {data.name || "Nama Pengguna"}
                            </h2>
                            <p className="mt-0.5 text-sm text-neutral-500">
                                {data.position_name || "Posisi belum diatur"}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                        String(data.is_active) === "1" ||
                                        String(data.is_active).toLowerCase() ===
                                            "active"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-neutral-100 text-neutral-600"
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    {String(data.is_active) === "1" ||
                                    String(data.is_active).toLowerCase() ===
                                        "active"
                                        ? "Aktif"
                                        : "Tidak Aktif"}
                                </span>
                                {data.hierarchy && (
                                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#484D91]">
                                        {data.hierarchy}
                                    </span>
                                )}
                            </div>

                            <div className="mt-5 space-y-3 border-t border-neutral-100 pt-4 text-sm">
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <BriefcaseBusiness className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span>
                                        {data.division || "Divisi belum diatur"}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span>
                                        {data.office || "Kantor belum diatur"}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span>
                                        {data.num_tlp ||
                                            "Nomor telepon belum diatur"}
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5 text-neutral-600">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                                    <span className="line-clamp-2">
                                        {data.address || "Alamat belum diatur"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Form */}
                    <section className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                        <div className="border-b border-neutral-200 px-5 py-5 sm:px-7">
                            <h2 className="text-lg font-bold text-neutral-900">
                                Informasi Profil
                            </h2>
                            <p className="mt-1 text-sm text-neutral-500">
                                Pastikan informasi yang tersimpan selalu akurat
                                dan terbaru.
                            </p>
                        </div>

                        <div className="border-b border-neutral-200 px-4 sm:px-7">
                            <div className="flex gap-5 overflow-x-auto">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const selected = activeTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`flex shrink-0 items-center gap-2 border-b-2 py-4 text-sm font-semibold transition ${
                                                selected
                                                    ? "border-[#484D91] text-[#484D91]"
                                                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                                            }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <form onSubmit={submit}>
                            <div className="min-h-[340px] px-5 py-6 sm:px-7">
                                {activeTab === "account" && (
                                    <div className="space-y-7">
                                        <div>
                                            <SectionHeading
                                                title="Informasi Akun"
                                                description="Identitas utama dan status akun yang digunakan untuk mengakses sistem."
                                            />
                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <Field
                                                    label="Nama Lengkap"
                                                    name="name"
                                                    value={data.name}
                                                    onChange={change}
                                                    error={errors.name}
                                                    required
                                                    placeholder="Masukkan nama lengkap"
                                                />
                                                <Field
                                                    label="Nomor Induk Karyawan (NIK)"
                                                    name="nik"
                                                    disabled
                                                    value={data.nik}
                                                    onChange={change}
                                                    error={errors.nik}
                                                    required
                                                    placeholder="Masukkan NIK"
                                                />
                                                {/* <SelectField label="Status Akun" name="is_active" value={data.is_active} onChange={change} error={errors.is_active} options={[{ value: "1", label: "Aktif" }, { value: "2", label: "Tidak Aktif" }]} /> */}
                                                <Field
                                                    label="Email"
                                                    name="email"
                                                    required
                                                    value={data.email}
                                                    onChange={change}
                                                    error={errors.num_tlp}
                                                    type="tel"
                                                    placeholder="Contoh: bprsatya@gmail.com"
                                                />
                                                <Field
                                                    label="Nomor Telepon"
                                                    name="num_tlp"
                                                    required
                                                    value={data.num_tlp}
                                                    onChange={change}
                                                    error={errors.num_tlp}
                                                    type="tel"
                                                    placeholder="Contoh: 081234567890"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <SectionHeading
                                                title="Keamanan Akun"
                                                description="Kosongkan password jika Anda tidak ingin mengubahnya."
                                            />
                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="sm:col-span-2">
                                                    <Field
                                                        label="Password Baru"
                                                        name="password"
                                                        value={data.password}
                                                        onChange={change}
                                                        error={errors.password}
                                                        type="password"
                                                        placeholder="Masukkan password baru (opsional)"
                                                    />
                                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-500">
                                                        <LockKeyhole className="h-3.5 w-3.5" />
                                                        Password lama tidak
                                                        ditampilkan demi
                                                        keamanan.
                                                    </p>
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <Field
                                                        label="Link Tanda Tangan"
                                                        required
                                                        name="signature_link"
                                                        value={
                                                            data.signature_link
                                                        }
                                                        onChange={change}
                                                        error={
                                                            errors.signature_link
                                                        }
                                                        type="url"
                                                        placeholder="https://contoh.com/signature.png"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === "personal" && (
                                    <div className="space-y-7">
                                        <div>
                                            <SectionHeading
                                                title="Identitas Pribadi"
                                                description="Informasi identitas dan data demografis karyawan."
                                            />
                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <DropdownString
                                                    label="Jenis Kelamin"
                                                    name="gender"
                                                    required
                                                    data={data.gender}
                                                    setData={(e) =>
                                                        setData("gender", e)
                                                    }
                                                    error={errors.gender}
                                                    list={["Pria", "Perempuan"]}
                                                />
                                                <DropdownString
                                                    label="Agama"
                                                    name="religion"
                                                    required
                                                    data={data.religion}
                                                    setData={(e) =>
                                                        setData("religion", e)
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
                                                <div className="sm:col-span-2">
                                                    <Field
                                                        label="Tanggal Lahir"
                                                        name="birth_date"
                                                        required
                                                        value={data.birth_date}
                                                        onChange={change}
                                                        error={
                                                            errors.birth_date
                                                        }
                                                        type="date"
                                                    />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label
                                                        htmlFor="address"
                                                        required
                                                        className="block text-sm font-medium text-neutral-700"
                                                    >
                                                        Alamat Lengkap
                                                    </label>
                                                    <textarea
                                                        id="address"
                                                        name="address"
                                                        rows={3}
                                                        value={data.address}
                                                        onChange={(e) =>
                                                            change(
                                                                "address",
                                                                e.target.value,
                                                            )
                                                        }
                                                        className={
                                                            textareaClass
                                                        }
                                                        placeholder="Masukkan alamat domisili lengkap"
                                                    />
                                                    {errors.address && (
                                                        <p className="mt-1 text-xs text-rose-600">
                                                            {errors.address}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 bg-neutral-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                                <p className="text-xs text-neutral-500">
                                    <span className="text-rose-500">*</span>{" "}
                                    Wajib diisi sesuai validasi sistem.
                                    {recentlySuccessful && (
                                        <span className="ml-2 font-medium text-emerald-600">
                                            Perubahan tersimpan.
                                        </span>
                                    )}
                                </p>
                                <div className="flex items-center justify-end gap-2">
                                    {activeTab !== "account" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveTab(
                                                    activeTab === "employment"
                                                        ? "personal"
                                                        : "account",
                                                )
                                            }
                                            className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                                        >
                                            Kembali
                                        </button>
                                    )}
                                    {activeTab !== "personal" ? (
                                        <button
                                            key="next"
                                            type="button"
                                            onClick={() => {
                                                if (activeTab === "account") {
                                                    setActiveTab("personal");
                                                }
                                            }}
                                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white transition hover:bg-[#1f2255]"
                                        >
                                            Selanjutnya{" "}
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <button
                                            key="submit"
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f2255] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing
                                                ? "Menyimpan..."
                                                : "Simpan Perubahan"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </section>
                </div>
            </div>
            {/* </AuthenticatedLayout> */}
        </>
    );
}
