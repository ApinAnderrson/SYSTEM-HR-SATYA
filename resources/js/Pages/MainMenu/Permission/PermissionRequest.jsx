import { Dropdown, DropdownAvatar } from "@/Components/reusable/Dropdown";
import { Field } from "@/Components/reusable/Field";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    BriefcaseBusiness,
    CalendarDays,
    ChevronRight,
    CircleUserRound,
    Clock3,
    FileText,
    Info,
    MapPin,
    Send,
    UserRoundCheck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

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

function calculateCalendarDays(startDate, endDate) {
    if (!startDate || !endDate) return 0;

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const difference = end.getTime() - start.getTime();

    if (difference < 0) return 0;

    return Math.floor(difference / 86_400_000) + 1;
}

function formatDate(date) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
}

function telpNum(value) {
    return value ? (value.trim().match(/.{1,4}/g))?.join('-') : '';
}

export default function PermissionRequest({
    auth,
    leaveTypes = [],
    employees = [],
}) {
    const user = auth?.user ?? {};

    const [alert, setAlert] = useState("");

    useEffect(() => {
        if (!alert) return;

        const timer = setTimeout(() => {
            setAlert("");
        }, 5000);

        return () => clearTimeout(timer);
    }, []);

    console.log(usePage().props.auth.user);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: usePage().props.auth.user,
        permission_date_from: "",
        permission_date_to: "",
        permission_time_from: "",
        permission_time_to: "",
        purpose_of_permission: "",
        address: "",
        telp_num: "",
    });

    function calculateWorkDays(startDate, returnDate) {
        if (!startDate || !returnDate) return 0;

        const start = new Date(`${startDate}T00:00:00Z`);
        const end = new Date(`${returnDate}T00:00:00Z`);

        if (start >= end) return 0;

        let total = 0;

        // console.log((new Date(start)).setUTCDate(new Date(start).getUTCDate + 1));

        for (
            const date = new Date(start);
            date < end;
            date.setUTCDate(date.getUTCDate() + 1)
        ) {
            const day = date.getUTCDay();

            if (day !== 0 && day !== 6) total++;
        }

        return total;
    }

    const totalDays = useMemo(
        () => calculateWorkDays(data.start_date, data.return_to_work_date),
        [data.start_date, data.return_to_work_date],
    );

    const selectedLeaveType = useMemo(
        () =>
            leaveTypes.find(
                (leaveType) =>
                    String(leaveType.id) === String(data.leave_type_id),
            ),
        [data.leave_type_id, leaveTypes],
    );

    useEffect(() => {
        setData("total_days", totalDays);
    }, [totalDays]);

    function submit(event) {
        event.preventDefault();
        post("/pengajuan-izin-sakit", {
            preserveScroll: true,

            onSuccess: () => {
                (reset(), toast.success("Pengajuan izin/sakit berhasil dikirim."));
            },
            onError: (errors) =>
                toast.error(
                    errors.from ??
                        Object.values(errors)[0] ??
                        "Pengajuan gagal dikirim.",
                ),
        });
    }

    return (
        <AuthenticatedLayout user={user}>
            <Head title="Pengajuan Cuti" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6 py-8">
                    <div className="overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                        <div className="relative px-6 py-7 sm:px-8">
                            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl" />
                            <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl" />

                            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-white/65">
                                        <span>Pengajuan Izin/Sakit</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Formulir Baru
                                        </span>
                                    </div>
                                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                        Formulir Pengajuan Izin/Sakit
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                                        Lengkapi informasi izin/sakit dan
                                        pastikan data pengganti sudah sesuai
                                        sebelum dikirim.
                                    </p>
                                </div>

                                <div className="flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                                    <Clock3 className="h-5 w-5 text-[#F0C653]" />
                                    <div>
                                        <p className="text-xs text-white/60">
                                            Sisa cuti tahunan
                                        </p>
                                        <p className="font-semibold">
                                            {user.remaining_annual_leave ?? 0}{" "}
                                            hari
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form
                        onSubmit={submit}
                        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                    >
                        <div className="space-y-6">
                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={CircleUserRound}
                                    title="Informasi Karyawan"
                                    description="Data karyawan diambil otomatis dari akun yang sedang masuk."
                                />

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label="Nama Karyawan">
                                        <input
                                            value={user.name ?? ""}
                                            readOnly
                                            className={`${inputClass} capitalize cursor-not-allowed bg-neutral-50 text-neutral-600`}
                                        />
                                    </Field>

                                    <Field label="NIK">
                                        <input
                                            value={user.nik ?? ""}
                                            readOnly
                                            className={`${inputClass} cursor-not-allowed bg-neutral-50 text-neutral-600`}
                                        />
                                    </Field>
                                </div>
                            </section>

                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={CalendarDays}
                                    title="Detail Cuti"
                                    description="Pilih jenis dan periode cuti yang ingin diajukan."
                                />

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field
                                        label="Tanggal Mulai"
                                        required
                                        error={errors.permission_date_from}
                                    >
                                        <input
                                            type="date"
                                            value={data.permission_date_from}
                                            onChange={(event) =>
                                                setData(
                                                    "permission_date_from",
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka:",
                                                        error,
                                                    );
                                                }
                                            }}
                                            className={inputClass}
                                        />
                                    </Field>

                                    <Field
                                        label="Tanggal Efektif Bekerja"
                                        error={errors.permission_date_to}
                                    >
                                        <input
                                            type="date"
                                            min={
                                                data.permission_date_to ||
                                                undefined
                                            }
                                            value={data.permission_date_to}
                                            onChange={(event) =>
                                                setData(
                                                    "permission_date_to",
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka",
                                                        error,
                                                    );
                                                }
                                            }}
                                            className={inputClass}
                                        />
                                    </Field>
                                    <Field
                                        label="Jam"
                                        required
                                        error={errors.permission_time_from}
                                    >
                                        <input
                                            type="time"
                                            value={data.permission_time_from}
                                            onChange={(event) =>
                                                setData(
                                                    "permission_time_from",
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka:",
                                                        error,
                                                    );
                                                }
                                            }}
                                            className={inputClass}
                                        />
                                    </Field>

                                    <Field
                                        label="Sampai Jam"
                                        error={errors.permission_time_to}
                                    >
                                        <input
                                            type="time"
                                            min={
                                                data.permission_time_to ||
                                                undefined
                                            }
                                            value={data.permission_time_to}
                                            onChange={(event) =>
                                                setData(
                                                    "permission_time_to",
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka",
                                                        error,
                                                    );
                                                }
                                            }}
                                            className={inputClass}
                                        />
                                    </Field>
                                    {/* <Field
                                        label="Lama Cuti"
                                        hint="Dihitung otomatis"
                                        error={errors.total_days}
                                    >
                                        <div className="relative">
                                            <input
                                                value={totalDays}
                                                readOnly
                                                className={`${inputClass} bg-neutral-50 pr-14 font-semibold`}
                                            />
                                            <span className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-sm text-neutral-500">
                                                Hari
                                            </span>
                                        </div>
                                    </Field> */}

                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Keperluan Izin"
                                            required
                                            error={errors.purpose_of_permission}
                                        >
                                            <textarea
                                                rows={4}
                                                value={
                                                    data.purpose_of_permission
                                                }
                                                onChange={(event) =>
                                                    setData(
                                                        "purpose_of_permission",
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Jelaskan keperluan pengajuan cuti..."
                                                className={`${inputClass} resize-none`}
                                            />
                                        </Field>
                                    </div>

                                    <Field
                                        label="Alamat yang bisa dihubungi"
                                        required
                                        error={errors.address}
                                    >
                                        <input
                                            type="text"
                                            value={data.address}
                                            onChange={(event) =>
                                                setData(
                                                    "address",
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka:",
                                                        error,
                                                    );
                                                }
                                            }}
                                            className={inputClass}
                                            placeholder="BPR Satya Mitra Andalan"
                                        />
                                    </Field>

                                    <Field
                                        label="Nomor Telepon"
                                        error={errors.telp_num}
                                    >
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={14}
                                            value={telpNum(data.telp_num)}
                                            onChange={(event) =>
                                                setData(
                                                    "telp_num",
                                                    event.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    ),
                                                )
                                            }
                                            onFocus={(event) => {
                                                try {
                                                    event.currentTarget.showPicker?.();
                                                } catch (error) {
                                                    console.warn(
                                                        "Date picker gagal dibuka",
                                                        error,
                                                    );
                                                }
                                            }}
                                            placeholder="0812-3456-7890"
                                            className={inputClass}
                                        />
                                    </Field>
                                </div>
                            </section>
                        </div>

                        <aside className="space-y-4 lg:sticky lg:top-24">
                            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-[#292a2e]" />
                                    <h2 className="font-semibold text-neutral-900">
                                        Ringkasan Pengajuan
                                    </h2>
                                </div>

                                <div className="space-y-4 text-sm">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Mulai
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {formatDate(data.permission_date_from)}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Efektif Bekerja
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {formatDate(
                                                    data.permission_date_to,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Dari jam
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {data.permission_time_from}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Sampai jam
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {
                                                    data.permission_time_to
                                                }
                                            </p>
                                        </div>
                                    </div>
{/* 
                                    <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
                                        <span className="text-neutral-500">
                                            Total durasi
                                        </span>
                                        <span className="rounded-full bg-[#F0C653]/20 px-3 py-1 font-semibold text-[#80630C]">
                                            {totalDays} hari
                                        </span>
                                    </div> */}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-[#484D91]/15 bg-[#484D91]/5 p-5">
                                <div className="mb-4 flex items-center gap-2 text-[#282B64]">
                                    <BriefcaseBusiness className="h-5 w-5" />
                                    <h2 className="font-semibold">
                                        Alur Persetujuan
                                    </h2>
                                </div>

                                <div className="space-y-3">
                                    {[
                                        "Kepala Bagian",
                                        "Manager",
                                        "Direksi",
                                    ].map((stage, index) => (
                                        <div
                                            key={stage}
                                            className="flex items-center gap-3"
                                        >
                                            <div className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs font-semibold text-[#484D91] shadow-sm">
                                                {index + 1}
                                            </div>
                                            <span className="text-sm text-neutral-700">
                                                {stage}
                                            </span>
                                            {index < 2 && (
                                                <ArrowRight className="ml-auto h-4 w-4 rotate-90 text-neutral-300" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
                                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                                <p className="text-xs leading-5">
                                    Durasi di halaman ini adalah estimasi hari
                                    kalender. Perhitungan final sebaiknya
                                    divalidasi kembali oleh server berdasarkan
                                    hari kerja dan hari libur.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#484D91] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#484D91]/20 transition hover:bg-[#3B407E] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? (
                                    "Mengirim..."
                                ) : (
                                    <>
                                        <Send className="h-4 w-4" />
                                        Kirim Pengajuan
                                    </>
                                )}
                            </button>

                            <Link
                                href="/leave-requests"
                                className="flex w-full items-center justify-center rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-900"
                            >
                                Batal
                            </Link>
                        </aside>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
