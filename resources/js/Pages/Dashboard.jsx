import AvatarDisplay from "@/Components/reusable/Avatar";
import LearnAndGrowCard from "@/Components/reusable/LearnAndGrowCard";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Link, Head, usePage } from "@inertiajs/react";
import {
    CalendarDays,
    ClipboardList,
    ArrowUpRight,
    BriefcaseBusiness,
    CalendarPlus,
    ShieldCheck,
    CheckCircle2,
    ChevronRight,
    Clock3,
    FileText,
    UserRound,
    Stethoscope,
    CalendarCheck,
    XCircle,
    Clock,
    Inbox,
} from "lucide-react";

export default function Dashboard({ combine, learnAndGrowCombine }) {
    const user = usePage().props.auth?.user;
    console.log(learnAndGrowCombine);
    const menus = [
        {
            title: "Pengajuan Cuti",
            description:
                "Ajukan permohonan cuti tahunan dan pantau status persetujuan Anda.",
            href: "/pengajuan-cuti",
            icon: CalendarCheck,
            iconStyle: "bg-emerald-50 text-emerald-600",
            hoverStyle: "group-hover:border-emerald-200",
        },
        {
            title: "Pengajuan Izin/Sakit",
            description:
                "Ajukan izin ketidakhadiran atau surat keterangan sakit secara online.",
            href: "/pengajuan-izin-sakit",
            icon: Stethoscope,
            iconStyle: "bg-rose-50 text-rose-600",
            hoverStyle: "group-hover:border-rose-200",
        },
        {
            title: "Kalender Satya",
            description:
                "Pantau jadwal kegiatan, agenda perusahaan, dan hari libur nasional.",
            href: "/kalender-satya",
            icon: CalendarDays,
            iconStyle: "bg-indigo-50 text-indigo-600",
            hoverStyle: "group-hover:border-indigo-200",
        },
        {
            title: "SOP & Procedures",
            description:
                "Lihat prosedur dan panduan operasional standar yang berlaku di perusahaan.",
            href: "/sop-prosedur",
            icon: FileText,
            iconStyle: "bg-blue-50 text-blue-600",
            hoverStyle: "group-hover:border-blue-200",
        },
    ];

    const leave = {
        employee: "Zulfiyan",
        duration: "1 Hari",
        reason: "Cuti Lebaran Haji",
        type: "Tahunan",
        submittedAt: "22 November 2026",
        startDate: "29 November 2026",
        endDate: "02 November 2026",
        status: "Disetujui",
    };


    return (
        <AuthenticatedLayout
        // header={
        //     <h2 className="text-xl font-semibold leading-tight text-gray-800">
        //         Dashboard
        //     </h2>
        // }
        >
            <Head title="Dashboard" />

            <div className="">
                <div className="mx-auto max-w-screen-2xl">
                    <div className="overflow-hidden sm:rounded-lg p-6 text-neutral-900">
                        <div className="w-full overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
                            {/* HEADER */}
                            <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
                                {/* Dashboard information */}
                                <div className="max-w-2xl">
                                    <div className="mb-3 inline-flex items-center rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                                        Dashboard Karyawan
                                    </div>

                                    <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
                                        My Dashboard
                                    </h1>

                                    <p className="mt-2 text-sm leading-6 text-neutral-500">
                                        Pantau pengajuan, riwayat, dan sisa cuti
                                        Anda melalui satu halaman yang
                                        terintegrasi.
                                    </p>
                                </div>

                                {user.hierarchy !== "Guest" && (
                                    <div className="flex min-w-56 items-center gap-4 rounded-2xl bg-brand-dark px-5 py-4 text-white shadow-lg shadow-brand-primary-100">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                                            <CalendarDays className="h-6 w-6" />
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                Sisa Cuti
                                            </p>

                                            <div className="mt-0.5 flex items-end gap-1">
                                                <p className="text-3xl font-bold leading-none">
                                                    34
                                                </p>
                                                <span className="text-sm text-white">
                                                    hari
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {/* Leave balance */}
                            </div>

                            {user.hierarchy !== "Guest" && (
                                <>
                                    {/* QUICK ACCESS */}
                                    <div className="flex flex-col p-6 border-t">
                                        {/* Header */}
                                        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                            <div>
                                                <h2 className="mt-1 text-xl font-semibold text-neutral-900">
                                                    Akses Cepat
                                                </h2>
                                            </div>

                                            <p className="text-sm text-neutral-400">
                                                {menus.length} layanan tersedia
                                            </p>
                                        </div>

                                        {/* Menu cards */}
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                            {menus.map((menu) => {
                                                const Icon = menu.icon;

                                                return (
                                                    <Link
                                                        key={menu.title}
                                                        href={menu.href}
                                                        className={`group relative flex min-h-44 flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-neutral-200/60 ${menu.hoverStyle}`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div
                                                                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${menu.iconStyle}`}
                                                            >
                                                                <Icon className="h-6 w-6" />
                                                            </div>

                                                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-400 transition group-hover:border-neutral-300 group-hover:bg-neutral-900 group-hover:text-white">
                                                                <ArrowUpRight className="h-4 w-4" />
                                                            </div>
                                                        </div>

                                                        <div className="mt-auto">
                                                            <h3 className="text-base font-semibold text-neutral-900">
                                                                {menu.title}
                                                            </h3>

                                                            <p className="mt-2 text-sm leading-6 text-neutral-500">
                                                                {
                                                                    menu.description
                                                                }
                                                            </p>
                                                        </div>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* HISTORY CUTI */}
                            {user.hierarchy !== "Guest" && (
                                <div
                                    className="border-t p-6 flex overflow-auto gap-5"
                                    id="dashboard-h"
                                >
                                    {combine && combine.length > 0 ? (
                                        combine.map((e, i) => {
                                            if (e.request_type === "leave") {
                                                return (
                                                    <article
                                                        key={`leave-${e.id || i}`}
                                                        className="sm:min-w-[45rem] min-w-80 bg-white overflow-hidden rounded-2xl border border-neutral-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                                    >
                                                        {/* Card header */}
                                                        <div className="flex flex-col gap-4 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-gray-200 p-3">
                                                                    <AvatarDisplay
                                                                        employeeName={
                                                                            e
                                                                                .user_leave_request
                                                                                ?.name
                                                                        }
                                                                        className="h-10 w-10 text-sm border-t"
                                                                    />
                                                                </div>

                                                                <div className="min-w-0">
                                                                    <p className="truncate font-semibold capitalize text-neutral-900">
                                                                        {
                                                                            e
                                                                                .user_leave_request
                                                                                ?.name
                                                                        }
                                                                    </p>
                                                                    <div className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                                                                        <Clock3 className="h-3.5 w-3.5" />
                                                                        <span>
                                                                            {
                                                                                e.duration
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                {e.status ===
                                                                    "approved" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                                                        <CheckCircle2 className="h-4 w-4" />
                                                                        Disetujui
                                                                    </div>
                                                                )}
                                                                {e.status ===
                                                                    "rejected" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                                                                        <XCircle className="h-4 w-4" />
                                                                        Ditolak
                                                                    </div>
                                                                )}
                                                                {e.status ===
                                                                    "pending" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                                                        <Clock className="h-4 w-4" />
                                                                        Menunggu
                                                                        Persetujuan
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Leave information */}
                                                        <div className="p-5">
                                                            <div className="flex items-start gap-3">
                                                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                                                                    <FileText className="h-4 w-4" />
                                                                </div>

                                                                <div>
                                                                    <p className="font-medium text-neutral-900 capitalize">
                                                                        {
                                                                            e.leave_details
                                                                        }
                                                                    </p>
                                                                    <span className="mt-1.5 inline-flex rounded-md bg-blue-50 px-2 py-1 text-xs font-medium capitalize text-blue-700">
                                                                        Cuti{" "}
                                                                        {
                                                                            e
                                                                                .leave_type
                                                                                ?.name
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Date information */}
                                                            <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-neutral-50 p-4 sm:grid-cols-3">
                                                                <DateItem
                                                                    label="Diajukan"
                                                                    value={new Date(
                                                                        e.submitted_at,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                                <DateItem
                                                                    label="Mulai Cuti"
                                                                    value={new Date(
                                                                        e.start_date,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                                <DateItem
                                                                    label="Selesai Cuti"
                                                                    value={new Date(
                                                                        e.return_to_work_date,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                            </div>
                                                        </div>
                                                    </article>
                                                );
                                            }

                                            if (
                                                e.request_type === "permission"
                                            ) {
                                                return (
                                                    <article
                                                        key={`perm-${e.id || i}`}
                                                        className="sm:min-w-[45rem] min-w-80 bg-blue-50/40 overflow-hidden rounded-2xl border border-neutral-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                                    >
                                                        {/* Card header */}
                                                        <div className="flex flex-col gap-4 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-gray-200 p-3">
                                                                    <AvatarDisplay
                                                                        employeeName={
                                                                            e
                                                                                .user_permission_request
                                                                                ?.name
                                                                        }
                                                                        className="h-10 w-10 text-sm border-t"
                                                                    />
                                                                </div>

                                                                <div className="min-w-0">
                                                                    <p className="truncate font-semibold capitalize text-neutral-900">
                                                                        {
                                                                            e
                                                                                .user_permission_request
                                                                                ?.name
                                                                        }
                                                                    </p>
                                                                    <div className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                                                                        <Clock3 className="h-3.5 w-3.5" />
                                                                        <span>
                                                                            {
                                                                                e.duration
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                {e.status ===
                                                                    "approved" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                                                        <CheckCircle2 className="h-4 w-4" />
                                                                        Disetujui
                                                                    </div>
                                                                )}
                                                                {e.status ===
                                                                    "rejected" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                                                                        <XCircle className="h-4 w-4" />
                                                                        Ditolak
                                                                    </div>
                                                                )}
                                                                {e.status ===
                                                                    "pending" && (
                                                                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                                                        <Clock className="h-4 w-4" />
                                                                        Menunggu
                                                                        Persetujuan
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Leave information */}
                                                        <div className="p-5">
                                                            <div className="flex items-start gap-3">
                                                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                                                                    <FileText className="h-4 w-4" />
                                                                </div>

                                                                <div>
                                                                    <p className="font-medium text-neutral-900 capitalize">
                                                                        {
                                                                            e.purpose_of_permission
                                                                        }
                                                                    </p>
                                                                    <span className="mt-1.5 inline-flex rounded-md bg-blue-50 px-2 py-1 text-xs font-medium capitalize text-blue-700">
                                                                        Izin /
                                                                        Sakit
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Date information */}
                                                            <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-neutral-50 p-4 sm:grid-cols-3">
                                                                <DateItem
                                                                    label="Diajukan"
                                                                    value={new Date(
                                                                        e.submitted_at,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                                <DateItem
                                                                    label="Mulai Izin"
                                                                    value={new Date(
                                                                        e.permission_date_from,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                                <DateItem
                                                                    label="Selesai Izin"
                                                                    value={new Date(
                                                                        e.permission_date_to,
                                                                    ).toLocaleDateString(
                                                                        "id-ID",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        },
                                                                    )}
                                                                />
                                                            </div>
                                                        </div>
                                                    </article>
                                                );
                                            }
                                            return null;
                                        })
                                    ) : (
                                        /* Empty / Not Found State */
                                        <div className="w-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 py-12 px-6 text-center">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm border border-neutral-200 text-neutral-400">
                                                <Inbox className="h-7 w-7" />
                                            </div>
                                            <h3 className="mt-4 text-base font-semibold text-neutral-800">
                                                Belum Ada Pengajuan
                                            </h3>
                                            <p className="mt-1 max-w-sm text-sm text-neutral-500">
                                                Tidak ada data riwayat pengajuan
                                                cuti maupun izin/sakit yang
                                                ditemukan saat ini.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                            <div
                                className={`border-t p-6 flex overflow-auto gap-5 ${learnAndGrowCombine.length < 1 ? "w-full" : ""}`}
                            >
                                <div
                                    className={`p-6 flex overflow-auto gap-5 ${learnAndGrowCombine.length < 1 ? "w-full" : ""}`}
                                    id="dashboard-h"
                                >
                                    {learnAndGrowCombine &&
                                    learnAndGrowCombine.length > 0 ? (
                                        learnAndGrowCombine.map((e, i) => {
                                            if (e.type === "documents") {
                                                return (
                                                    <LearnAndGrowCard
                                                        resource={{
                                                            type: "pdf",
                                                            category:
                                                                e.category,
                                                            title: e.title,
                                                            description:
                                                                e.description,
                                                            extension: "PDF",
                                                            createAt:
                                                                e.created_at,
                                                            url: e.document_url,
                                                        }}
                                                    />
                                                );
                                            }

                                            if (e.type === "videos") {
                                                return (
                                                    <LearnAndGrowCard
                                                        resource={{
                                                            type: "video",
                                                            category:
                                                                e.category,
                                                            title: e.title,
                                                            description:
                                                                e.description,
                                                            extension: "PDF",
                                                            createAt:
                                                                e.created_at,
                                                            url: e.video_url,
                                                        }}
                                                    />
                                                );
                                            }
                                            return null;
                                        })
                                    ) : (
                                        /* Empty / Not Found State */
                                        <div className="w-full bg-blue-500 flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 py-12 px-6 text-center">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm border border-neutral-200 text-neutral-400">
                                                <Inbox className="h-7 w-7" />
                                            </div>
                                            <h3 className="mt-4 text-base font-semibold text-neutral-800">
                                                Belum Ada SOP & Procedures
                                            </h3>
                                            <p className="mt-1 max-w-sm text-sm text-neutral-500">
                                                Tidak ada data SOP & Procedures
                                                yang ditemukan saat ini.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function DateItem({ label, value }) {
    return (
        <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />

            <div>
                <p className="text-xs text-neutral-500">{label}</p>
                <p className="mt-0.5 text-sm font-medium text-neutral-800">
                    {value}
                </p>
            </div>
        </div>
    );
}