import { DropdownAvatar } from "@/Components/reusable/Dropdown";
import { Field } from "@/Components/reusable/Field";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    BriefcaseBusiness,
    CalendarDays,
    ChevronRight,
    CircleUserRound,
    Clock,
    FileText,
    Info,
    Send,
} from "lucide-react";
import { useMemo } from "react";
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

function formatDate(date) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
}

// Helper to calculate hours between HH:mm strings
function calculateHours(timeFrom, timeTo) {
    if (!timeFrom || !timeTo) return 0;

    const [h1, m1] = timeFrom.split(":").map(Number);
    const [h2, m2] = timeTo.split(":").map(Number);

    let d1 = new Date();
    d1.setHours(h1, m1, 0);
    let d2 = new Date();
    d2.setHours(h2, m2, 0);

    // If end time is past midnight
    if (d2 < d1) d2.setDate(d2.getDate() + 1);

    const diff = (d2 - d1) / (1000 * 60 * 60);
    return diff > 0 ? parseFloat(diff.toFixed(1)) : 0;
}

export default function OvertimeRequest({ auth, employees }) {
    const user = auth?.user ?? {};

    const { data, setData, post, processing, errors, reset } = useForm({
        overtime_employee: "",
        overtime_date: "",
        start_time: "",
        end_time: "",
        task_description: ""
    });

    const duration = useMemo(
        () => calculateHours(data.start_time, data.end_time),
        [data.start_time, data.end_time],
    );

    function submit(event) {
        event.preventDefault();
        post("/pengajuan-lembur", {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                toast.success("Pengajuan lembur berhasil dikirim.");
            },
            onError: (errors) =>
                toast.error(
                    errors.overtime_date ??
                        Object.values(errors)[0] ??
                        "Pengajuan gagal dikirim.",
                ),
        });
    }

    return (
        <AuthenticatedLayout user={user}>
            <Head title="Pengajuan Lembur" />

            <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6 py-8">
                    <div className="overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                        <div className="relative px-6 py-7 sm:px-8">
                            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl" />
                            <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl" />

                            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-white/65">
                                        <span>Pengajuan Lembur</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <span className="text-white">
                                            Formulir Baru
                                        </span>
                                    </div>
                                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                        Formulir Pengajuan Lembur
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                                        Lengkapi informasi jadwal lembur dan
                                        deskripsi pekerjaan yang akan dilakukan
                                        sebelum dikirim untuk disetujui.
                                    </p>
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
                                    {/* <Field label="Nama Karyawan"> */}
                                        <DropdownAvatar
                                            label={"Nama Karyawan"}
                                            list={employees}
                                            data={data.overtime_employee}
                                            setData={(value) =>
                                                setData(
                                                    "overtime_employee",
                                                    value,
                                                )
                                            }
                                            errors={errors.overtime_employee}
                                            inputClass={
                                                "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                                            }
                                            placeholder="Pilih karyawan pengganti"
                                        />
                                    {/* </Field> */}

                                    <Field label="NIK">
                                        <input
                                            value={employees.find((item) => String(item.id) === String(data.overtime_employee))?.nik ?? ""}
                                            readOnly
                                            placeholder="26000"
                                            className={`${inputClass} cursor-not-allowed bg-neutral-50 text-neutral-600`}
                                        />
                                    </Field>
                                </div>
                            </section>

                            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                                <SectionTitle
                                    icon={Clock}
                                    title="Detail Lembur"
                                    description="Tentukan tanggal, jam, dan deskripsi pekerjaan lembur."
                                />

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Tanggal Lembur"
                                            required
                                            error={errors.overtime_date}
                                        >
                                            <input
                                                type="date"
                                                value={data.overtime_date}
                                                onChange={(event) =>
                                                    setData(
                                                        "overtime_date",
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
                                    </div>

                                    <Field
                                        label="Jam Mulai"
                                        required
                                        error={errors.start_time}
                                    >
                                        <input
                                            type="time"
                                            value={data.start_time}
                                            onChange={(event) =>
                                                setData(
                                                    "start_time",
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
                                        label="Jam Selesai"
                                        required
                                        error={errors.end_time}
                                    >
                                        <input
                                            type="time"
                                            value={data.end_time}
                                            onChange={(event) =>
                                                setData(
                                                    "end_time",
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

                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Deskripsi Pekerjaan (Tugas Lembur)"
                                            required
                                            error={errors.task_description}
                                        >
                                            <textarea
                                                rows={4}
                                                value={data.task_description}
                                                onChange={(event) =>
                                                    setData(
                                                        "task_description",
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Jelaskan detail pekerjaan yang akan diselesaikan selama lembur..."
                                                className={`${inputClass} resize-none`}
                                            />
                                        </Field>
                                    </div>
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
                                    <div className="rounded-xl bg-neutral-50 p-3">
                                        <p className="text-xs text-neutral-400">
                                            Tanggal Pelaksanaan
                                        </p>
                                        <p className="mt-1 font-medium text-neutral-800">
                                            {formatDate(data.overtime_date)}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Mulai Jam
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {data.start_time || "—"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-neutral-50 p-3">
                                            <p className="text-xs text-neutral-400">
                                                Selesai Jam
                                            </p>
                                            <p className="mt-1 font-medium text-neutral-800">
                                                {data.end_time || "—"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
                                        <span className="text-neutral-500">
                                            Estimasi Durasi
                                        </span>
                                        <span className="rounded-full bg-[#F0C653]/20 px-3 py-1 font-semibold text-[#80630C]">
                                            {duration} Jam
                                        </span>
                                    </div>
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
                                    Durasi jam di halaman ini adalah estimasi.
                                    Perhitungan final akan divalidasi oleh
                                    sistem berdasarkan absensi aktual.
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
                                href="/overtime-requests"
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
