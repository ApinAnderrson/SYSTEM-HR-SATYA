import { Head, Link, useForm } from "@inertiajs/react";
import {
    AlertCircle,
    ArrowRight,
    Eye,
    EyeOff,
    Fingerprint,
    LockKeyhole,
    ShieldCheck,
} from "lucide-react";
import { useState } from "react";

export default function Login({ canResetPassword = false, status }) {
    const [showPassword, setShowPassword] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        setError,
        clearErrors,
        reset,
    } = useForm({
        nik: "",
        password: "",
    });

    // Catch general auth errors from backend (e.g., errors.message, errors.auth)
    // or fallback to field-level errors
    const generalError =
        errors.message ||
        errors.auth ||
        errors.login ||
        (errors.nik && errors.password ? "NIK atau kata sandi salah." : null);

    const submit = (event) => {
        event.preventDefault();
        clearErrors();

        if (!data.nik.trim()) {
            setError("nik", "Nomor Induk Karyawan wajib diisi.");
            return;
        }

        if (!data.password) {
            setError("password", "Kata sandi wajib diisi.");
            return;
        }

        post("/login", {
            preserveScroll: true,
            onFinish: () => reset("password"),
        });
    };

    return (
        <>
            <Head title="Login" />

            <main className="grid min-h-screen bg-brand-surface lg:grid-cols-[1.05fr_0.95fr]">
                {/* Brand panel */}
                <section className="relative hidden overflow-hidden bg-gradient-to-br from-brand-dark via-brand-primary to-brand-secondary p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
                    <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -left-10 -top-10 h-56 w-56 rounded-full bg-brand-red/20" />
                    <div className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-brand-gold/20 blur-sm" />
                    <div className="absolute right-10 top-20 h-36 w-36 rounded-full bg-brand-secondary/25 blur-2xl" />

                    <div className="relative w-fit">
                        <img
                            src="/img/Logo.png"
                            alt="BPR Satya Mitra Andalan"
                            className="h-14 w-auto object-contain"
                        />
                    </div>

                    <div className="relative max-w-xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-blue-50">
                            <ShieldCheck className="h-4 w-4 text-brand-gold" />
                            Portal internal karyawan
                        </span>

                        <h1 className="mt-7 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                            Satu ruang untuk mengelola aktivitas karyawan.
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-7 text-blue-50/70">
                            Akses pengajuan cuti, surat tugas, SOP, dan
                            informasi internal perusahaan secara aman dan
                            terintegrasi.
                        </p>

                        <div className="mt-10 grid grid-cols-3 gap-3">
                            {[
                                "Pengajuan Cuti",
                                "Dokumen SOP",
                                "Surat Tugas",
                            ].map((feature) => (
                                <div
                                    key={feature}
                                    className="rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-4 text-sm text-blue-50/85 backdrop-blur-sm"
                                >
                                    <span className="mb-3 block h-1.5 w-8 rounded-full bg-brand-gold" />
                                    {feature}
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="relative text-xs text-blue-50/50">
                        © {new Date().getFullYear()} PT Satya Mitra Andalan
                    </p>
                </section>

                {/* Login panel */}
                <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                    <div className="w-full max-w-md">
                        <div className="mb-10 w-fit rounded-xl bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-200 lg:hidden">
                            <img
                                src="/img/Logo.png"
                                alt="BPR Satya Mitra Andalan"
                                className="h-11 w-auto object-contain"
                            />
                        </div>

                        <div>
                            <p className="flex items-center gap-2 text-sm font-semibold text-brand-primary">
                                <span className="h-2 w-2 rounded-full bg-brand-red" />
                                Selamat datang kembali
                            </p>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Masuk ke akun Anda
                            </h2>
                            <p className="mt-3 text-sm leading-6 text-slate-500">
                                Gunakan NIK dan kata sandi yang telah
                                terdaftar untuk melanjutkan.
                            </p>
                        </div>

                        {status && (
                            <div className="mt-6 rounded-xl border border-brand-secondary/30 bg-brand-muted px-4 py-3 text-sm text-brand-primary">
                                {status}
                            </div>
                        )}

                        {/* General Login Error Banner */}
                        {(generalError || errors.nik || errors.password) && (
                            <div
                                role="alert"
                                className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
                            >
                                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                                <div>
                                    <p className="font-semibold">
                                        Gagal masuk
                                    </p>
                                    <p className="mt-0.5 text-xs leading-5 text-rose-600">
                                        {generalError ||
                                            errors.nik ||
                                            errors.password}
                                    </p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={submit} className="mt-8 space-y-5">
                            <div>
                                <label
                                    htmlFor="nik"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Nomor Induk Karyawan
                                </label>

                                <div
                                    className={`flex items-center rounded-xl border bg-white px-4 shadow-sm transition focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/10 ${
                                        errors.nik || generalError
                                            ? "border-rose-400"
                                            : "border-slate-200"
                                    }`}
                                >
                                    <Fingerprint className="h-5 w-5 shrink-0 text-slate-400" />
                                    <input
                                        id="nik"
                                        type="text"
                                        value={data.nik}
                                        onChange={(event) => {
                                            setData("nik", event.target.value);
                                            if (errors.nik) clearErrors("nik");
                                        }}
                                        className="w-full border-0 bg-transparent px-3 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                                        placeholder="Masukkan Nomor Induk Karyawan"
                                        autoComplete="username"
                                        autoFocus
                                        required
                                    />
                                </div>

                                {errors.nik && (
                                    <p className="mt-2 text-xs font-medium text-rose-600">
                                        {errors.nik}
                                    </p>
                                )}
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-medium text-slate-700"
                                    >
                                        Kata sandi
                                    </label>

                                    {canResetPassword && (
                                        <Link
                                            href="/forgot-password"
                                            className="text-xs font-semibold text-brand-primary transition hover:text-brand-dark"
                                        >
                                            Lupa kata sandi?
                                        </Link>
                                    )}
                                </div>

                                <div
                                    className={`flex items-center rounded-xl border bg-white px-4 shadow-sm transition focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/10 ${
                                        errors.password || generalError
                                            ? "border-rose-400"
                                            : "border-slate-200"
                                    }`}
                                >
                                    <LockKeyhole className="h-5 w-5 shrink-0 text-slate-400" />
                                    <input
                                        id="password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        value={data.password}
                                        onChange={(event) => {
                                            setData(
                                                "password",
                                                event.target.value,
                                            );
                                            if (errors.password)
                                                clearErrors("password");
                                        }}
                                        className="w-full border-0 bg-transparent px-3 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                                        placeholder="Masukkan kata sandi"
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((value) => !value)
                                        }
                                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan kata sandi"
                                                : "Tampilkan kata sandi"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="mt-2 text-xs font-medium text-rose-600">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-primary/20 transition hover:bg-brand-dark focus:outline-none focus:ring-4 focus:ring-brand-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? "Sedang masuk..." : "Masuk"}
                                {!processing && (
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                )}
                            </button>
                        </form>

                        <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
                            <ShieldCheck className="h-4 w-4" />
                            Akses terbatas untuk karyawan terdaftar
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}