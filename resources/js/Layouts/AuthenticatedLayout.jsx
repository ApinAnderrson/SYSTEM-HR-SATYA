import AvatarDisplay from "@/Components/reusable/Avatar";
import { Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeftRight,
    Bell,
    BookOpen,
    Calendar1,
    ChevronDown,
    ClipboardCheck,
    ClipboardList,
    ClipboardListIcon,
    ClockAlert,
    File,
    FileBadge2,
    FilePlus2,
    FilePlusIcon,
    FormInput,
    History,
    Inbox,
    LayoutDashboard,
    LogOut,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    User,
    Video,
    VideoIcon,
    X,
} from "lucide-react";
import React, { memo, useMemo, useState } from "react";

// --- NAVIGATION CONFIGURATIONS ---
// You can restrict items using:
// - `allowedPositions`: e.g. ["HRD", "Staff IT"]
// - `allowedHierarchies`: e.g. ["Direksi", "Kepala Bagian", "Manager"]
// If both are provided, the user gets access if EITHER matches (OR condition).
// "Admin" automatically bypasses all restrictions.
const rawNavigation = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
        label: "Pengajuan",
        icon: FilePlus2,
        allowedHierarchies: [
            "Direksi",
            "Kepala Bagian",
            "Manajer",
            "Admin",
            "Staff",
        ],
        subItems: [
            {
                label: "Cuti",
                href: "/pengajuan-cuti",
                icon: FilePlus2,
                allowedHierarchies: [
                    "Direksi",
                    "Kepala Bagian",
                    "Manajer",
                    "Admin",
                    "Staff",
                ],
            },
            {
                label: "Izin/Sakit",
                href: "/pengajuan-izin-sakit",
                icon: FilePlusIcon,
                allowedHierarchies: [
                    "Direksi",
                    "Kepala Bagian",
                    "Manajer",
                    "Admin",
                    "Staff",
                ],
            },
            {
                label: "Lembur",
                href: "/pengajuan-lembur",
                icon: FilePlusIcon,
                allowedHierarchies: [
                    "Direksi",
                    "Kepala Bagian",
                    "Manajer",
                    "Admin",
                    "Staff",
                ],
            },
        ],
    },
    {
        label: "Persetujuan",
        href: "/persetujuan",
        icon: ClipboardCheck,
        // Accessible by specific leadership hierarchies OR by specific positions (like HRD)
        allowedHierarchies: ["Direksi", "Kepala Bagian", "Manajer", "Admin"],
        allowedPositions: ["HRD", "Admin"],
    },
    {
        label: "Riwayat",
        href: "/riwayat",
        icon: History,
        allowedHierarchies: ["Direksi", "Kepala Bagian", "Manajer", "Admin", "Staff"],
    },
    {
        label: "Mutasi Saldo Cuti",
        href: "/mutasi-saldo-cuti",
        icon: ArrowLeftRight,
        allowedPositions: ["HRD", "Admin"],
    },
    {
        label: "Absensi",
        href: "/absensi",
        icon: ClockAlert,
        allowedHierarchies: [
                    "Direksi",
                    "Kepala Bagian",
                    "Manajer",
                    "Admin",
                    "Staff",
                ],
    },
    {
        label: "Kalendar Satya",
        href: "/kalender-satya",
        icon: Calendar1,
        allowedHierarchies: [
                    "Direksi",
                    "Kepala Bagian",
                    "Manajer",
                    "Admin",
                    "Staff",
                ],
    },
];

const rawLearnAndGrow = [
    {
        label: "SOP & Prosedur",
        href: "/sop-prosedur",
        icon: ClipboardList,
    },
    {
        label: "Penginputan",
        icon: FormInput,
        allowedPositions: ["Kepatuhan", "Admin"],   
        subItems: [
            {
                label: "Penginputan Video",
                href: "/penginputan-video",
                allowedPositions: ["Kepatuhan", "Admin"],
                icon: VideoIcon,
            },
            {
                label: "Penginputan Dokumen",
                href: "/penginputan-dokumen",
                allowedPositions: ["Kepatuhan", "Admin"],
                icon: File,
            },
        ],
    },
    {
        label: "Kuis",
        href: "/kuis",
        icon: ClipboardListIcon,
        allowedPositions: ["Guest", "Admin"],
        allowedHierarchies: ["Guest"],
    },
    {
        label: "Kumpulan Kuis",
        href: "/kumpulan-kuis",
        icon: ClipboardListIcon,
        allowedPositions: ["Kepatuhan", "Admin", "Direksi"],
    },
];

const rawDocuments = [
    {
        label: "Surat Tugas",
        href: "/surat-tugas",
        icon: FileBadge2,
    },
    { label: "Company Rules", href: "/company-rules", icon: BookOpen },
    {
        label: "Learning Videos",
        href: "/learning-videos",
        icon: Video,
    },
];

const rawUserManagement = [
    {
        label: "Karyawan",
        href: "/karyawan",
        icon: FileBadge2,
        allowedPositions: ["HRD", "Direksi", "Admin"],
    },
    {
        label: "Hirarki",
        href: "/hirarki-karyawan",
        icon: BookOpen,
        allowedPositions: ["HRD", "Direksi", "Admin"],
    },
];

function getShortName(usn) {
    const words = usn?.trim().split(/\s+/).filter(Boolean) || [];
    if (words.length === 0) return "User";
    if (words.length === 1) return words[0];

    const initials = words
        .slice(1)
        .map((word) => word[0].toUpperCase())
        .join(" ");

    return `${words[0]} ${initials}`;
}

// Reusable menu item that supports both direct links & nested dropdowns
const SidebarNavItem = memo(function SidebarNavItem({
    item,
    sidebarCollapsed,
    setSidebarCollapsed,
    expandedMenus,
    toggleMenu,
    isActive,
    closeMobileSidebar,
}) {
    const Icon = item.icon;

    // DROPDOWN VARIANT
    if (item.subItems && item.subItems.length > 0) {
        const isExpanded = !!expandedMenus[item.label];
        const isAnyChildActive = item.subItems.some((sub) =>
            isActive(sub.href),
        );

        return (
            <div className="flex flex-col">
                <button
                    type="button"
                    onClick={() => {
                        if (sidebarCollapsed) {
                            setSidebarCollapsed(false);
                            toggleMenu(item.label, true);
                        } else {
                            toggleMenu(item.label);
                        }
                    }}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`group flex w-full h-11 items-center rounded-xl text-sm transition-colors ${
                        sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3"
                    } ${
                        isAnyChildActive
                            ? "bg-brand-primary/10 text-brand-primary font-medium"
                            : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                    }`}
                >
                    <Icon
                        className={`h-5 w-5 shrink-0 ${
                            isAnyChildActive
                                ? "text-brand-primary"
                                : "text-neutral-500 transition-colors group-hover:text-neutral-700"
                        }`}
                    />
                    {!sidebarCollapsed && (
                        <>
                            <span className="truncate">{item.label}</span>
                            <ChevronDown
                                className={`ml-auto h-4 w-4 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                }`}
                            />
                        </>
                    )}
                </button>

                {/* Submenu animation */}
                <div
                    className={`grid transition-all duration-300 ease-in-out ${
                        isExpanded && !sidebarCollapsed
                            ? "grid-rows-[1fr] opacity-100 mt-1"
                            : "grid-rows-[0fr] opacity-0"
                    }`}
                >
                    <div className="overflow-hidden flex flex-col space-y-1">
                        {item.subItems.map((sub) => {
                            const subActive = isActive(sub.href);
                            const SubIcon = sub.icon;
                            return (
                                <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={closeMobileSidebar}
                                    className={`group flex h-10 items-center gap-3 rounded-xl px-3 pl-11 text-sm transition-colors ${
                                        subActive
                                            ? "bg-brand-primary/10 text-brand-primary font-medium"
                                            : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                                    }`}
                                >
                                    {SubIcon && (
                                        <SubIcon
                                            className={`h-4 w-4 shrink-0 ${
                                                subActive
                                                    ? "text-brand-primary"
                                                    : "text-neutral-400 group-hover:text-neutral-600"
                                            }`}
                                        />
                                    )}
                                    <span className="truncate">
                                        {sub.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // REGULAR LINK VARIANT
    const active = isActive(item.href);

    return (
        <Link
            href={item.href}
            onClick={closeMobileSidebar}
            title={sidebarCollapsed ? item.label : undefined}
            className={`group flex h-11 items-center rounded-xl text-sm transition-colors ${
                sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3"
            } ${
                active
                    ? "bg-brand-primary/10 text-brand-primary font-medium"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            }`}
        >
            <Icon
                className={`h-5 w-5 shrink-0 ${
                    active
                        ? "text-brand-primary"
                        : "text-neutral-500 transition-colors group-hover:text-neutral-700"
                }`}
            />
            {!sidebarCollapsed && (
                <span className="truncate">{item.label}</span>
            )}
            {active && !sidebarCollapsed && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-primary" />
            )}
        </Link>
    );
});

export default function AuthenticatedLayout({ header, children }) {
    const page = usePage();
    const user = page.props.auth?.user;
    const currentUrl = page.url.split("?")[0];

    // Detect user position, hierarchy, and admin privileges
    const positionName = (
        typeof user?.position_name === "object"
            ? user?.position_name?.name
            : user?.position_name || user?.position || ""
    )
        ?.toString()
        .trim();

    const hierarchyName = (
        typeof user?.hierarchy_name === "object"
            ? user?.hierarchy_name?.name
            : user?.hierarchy_name ||
              user?.hierarchy?.name ||
              user?.hierarchy ||
              ""
    )
        ?.toString()
        .trim();

    const userRoleValue = (
        typeof user?.role === "object" ? user?.role?.name : user?.role || ""
    )
        ?.toString()
        .trim();

    const isAdmin =
        userRoleValue?.toLowerCase() === "admin" ||
        positionName?.toLowerCase() === "admin" ||
        hierarchyName?.toLowerCase() === "admin" ||
        user?.is_admin === true;

    // Filter menu items based on positionName, hierarchyName, and allow everything for Admin
    const filterNavItems = (items) => {
        return items
            .map((item) => {
                if (item.subItems && item.subItems.length > 0) {
                    const filteredSubItems = filterNavItems(item.subItems);
                    if (filteredSubItems.length === 0) return null;
                    return { ...item, subItems: filteredSubItems };
                }

                // Admins have access to everything
                if (isAdmin) return item;

                const hasPositionRestrictions =
                    Array.isArray(item.allowedPositions) &&
                    item.allowedPositions.length > 0;
                const hasHierarchyRestrictions =
                    Array.isArray(item.allowedHierarchies) &&
                    item.allowedHierarchies.length > 0;

                // If no restrictions are set on this item, it is open to all
                if (!hasPositionRestrictions && !hasHierarchyRestrictions) {
                    return item;
                }

                const matchesPosition =
                    hasPositionRestrictions &&
                    item.allowedPositions.some(
                        (pos) =>
                            pos.toLowerCase() === positionName.toLowerCase(),
                    );

                const matchesHierarchy =
                    hasHierarchyRestrictions &&
                    item.allowedHierarchies.some(
                        (h) => h.toLowerCase() === hierarchyName.toLowerCase(),
                    );

                // Granted if matches position OR matches hierarchy
                return matchesPosition || matchesHierarchy ? item : null;
            })
            .filter(Boolean);
    };

    const navigation = useMemo(
        () => filterNavItems(rawNavigation),
        [positionName, hierarchyName, isAdmin],
    );
    const learnAndGrow = useMemo(
        () => filterNavItems(rawLearnAndGrow),
        [positionName, hierarchyName, isAdmin],
    );
    const documents = useMemo(
        () => filterNavItems(rawDocuments),
        [positionName, hierarchyName, isAdmin],
    );
    const userManagement = useMemo(
        () => filterNavItems(rawUserManagement),
        [positionName, hierarchyName, isAdmin],
    );

    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const isActive = (href) => {
        if (!href) return false;
        if (href === "/dashboard") return currentUrl === href;
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    // Auto-detect and open dropdowns that contain the current URL
    const [expandedMenus, setExpandedMenus] = useState(() => {
        const initialState = {};
        const checkSections = [
            navigation,
            learnAndGrow,
            documents,
            userManagement,
        ];

        checkSections.forEach((group) => {
            group.forEach((item) => {
                if (item.subItems) {
                    initialState[item.label] = item.subItems.some(
                        (sub) =>
                            currentUrl === sub.href ||
                            currentUrl.startsWith(`${sub.href}/`),
                    );
                }
            });
        });
        return initialState;
    });

    const toggleMenu = (label, forceOpen = false) => {
        setExpandedMenus((prev) => ({
            ...prev,
            [label]: forceOpen ? true : !prev[label],
        }));
    };

    const userName = user?.name || user?.nama || "User";
    const shortName = getShortName(userName);
    const displayRole =
        positionName || hierarchyName || userRoleValue || "Karyawan";

    const closeMobileSidebar = () => setMobileSidebarOpen(false);

    return (
        <div className="min-h-screen text-neutral-900">
            {mobileSidebarOpen && (
                <button
                    type="button"
                    className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-sm lg:hidden"
                    onClick={closeMobileSidebar}
                    aria-label="Tutup sidebar"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-neutral-200 bg-white transition-all duration-300 lg:translate-x-0 ${
                    mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
                } ${sidebarCollapsed ? "lg:w-20" : "w-72 lg:w-72"}`}
            >
                <div
                    className={`flex h-20 shrink-0 items-center border-b border-neutral-100 ${
                        sidebarCollapsed
                            ? "justify-center px-3"
                            : "justify-between px-5"
                    }`}
                >
                    <Link
                        href="/dashboard"
                        className="flex min-w-0 items-center gap-3"
                        onClick={closeMobileSidebar}
                    >
                        <div className="grid place-items-center rounded-xl text-lg font-bold text-white shadow-sm">
                            <img src="/img/Logo.png" alt="" className="h-14"/>
                        </div>
{/* 
                        {!sidebarCollapsed && (
                            <div className="min-w-0">
                                <p className="truncate text-lg font-bold tracking-wide text-neutral-900">
                                    SATYA
                                </p>
                                <p className="truncate text-xs text-neutral-500">
                                    HR Management System
                                </p>
                            </div>
                        )} */}
                    </Link>

                    <button
                        type="button"
                        onClick={closeMobileSidebar}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 lg:hidden"
                        aria-label="Tutup sidebar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-6">
                    {/* SECTION 1: MENU UTAMA */}
                    {navigation.length > 0 && (
                        <>
                            {!sidebarCollapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                                    Menu Utama
                                </p>
                            )}
                            <div className="space-y-1.5 mb-8">
                                {navigation.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        sidebarCollapsed={sidebarCollapsed}
                                        setSidebarCollapsed={
                                            setSidebarCollapsed
                                        }
                                        expandedMenus={expandedMenus}
                                        toggleMenu={toggleMenu}
                                        isActive={isActive}
                                        closeMobileSidebar={closeMobileSidebar}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    {/* SECTION 2: LEARN & GROW */}
                    {learnAndGrow.length > 0 && (
                        <>
                            {!sidebarCollapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                                    LEARN & GROW
                                </p>
                            )}
                            <div className="space-y-1.5 mb-8">
                                {learnAndGrow.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        sidebarCollapsed={sidebarCollapsed}
                                        setSidebarCollapsed={
                                            setSidebarCollapsed
                                        }
                                        expandedMenus={expandedMenus}
                                        toggleMenu={toggleMenu}
                                        isActive={isActive}
                                        closeMobileSidebar={closeMobileSidebar}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    {/* SECTION 3: USERS MANAGEMENT */}
                    {userManagement.length > 0 && (
                        <>
                            {!sidebarCollapsed && (
                                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                                    USERS MANAGEMENT
                                </p>
                            )}
                            <div className="space-y-1.5 mb-8">
                                {userManagement.map((item) => (
                                    <SidebarNavItem
                                        key={item.label}
                                        item={item}
                                        sidebarCollapsed={sidebarCollapsed}
                                        setSidebarCollapsed={
                                            setSidebarCollapsed
                                        }
                                        expandedMenus={expandedMenus}
                                        toggleMenu={toggleMenu}
                                        isActive={isActive}
                                        closeMobileSidebar={closeMobileSidebar}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </nav>

                <div className="border-t border-neutral-100 p-3">
                    <div
                        className={`flex items-center rounded-xl bg-neutral-50 ${
                            sidebarCollapsed
                                ? "justify-center p-2"
                                : "gap-3 px-3 py-3"
                        }`}
                    >
                        <AvatarDisplay
                            employeeName={userName}
                            className="h-10 w-10 text-sm"
                        />

                        {!sidebarCollapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate capitalize text-sm font-semibold text-neutral-800">
                                    {shortName}
                                </p>
                                <p className="truncate text-xs text-neutral-500">
                                    {displayRole}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            <div
                className={`min-h-screen transition-[padding] duration-300 bg-gray-50 relative ${
                    sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
                }`}
            >
                {/* DECORATION */}
                <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                    <div className="absolute -left-52 -top-96 h-[60rem] w-[60rem] rounded-full bg-blue-800/5 blur-3xl" />
                    <div className="absolute top-[35rem] -right-[50rem] h-[70rem] w-[100rem] rounded-full bg-yellow-500/5 blur-3xl" />
                    <div className="absolute -right-52 -top-64 h-[30rem] w-[30rem] rounded-full bg-indigo-500/10 blur-xl" />
                </div>

                <header className="sticky top-0 z-30 flex h-20 items-center border-b border-neutral-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(true)}
                        className="mr-3 rounded-xl p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 lg:hidden"
                        aria-label="Buka sidebar"
                    >
                        <Menu className="h-6 w-6" />
                    </button>

                    <button
                        type="button"
                        onClick={() => setSidebarCollapsed((value) => !value)}
                        className="mr-4 hidden rounded-xl p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 lg:block"
                        aria-label={
                            sidebarCollapsed
                                ? "Perluas sidebar"
                                : "Ciutkan sidebar"
                        }
                    >
                        {sidebarCollapsed ? (
                            <PanelLeftOpen className="h-5 w-5" />
                        ) : (
                            <PanelLeftClose className="h-5 w-5" />
                        )}
                    </button>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-normal text-neutral-500 sm:text-sm">
                            Welcome
                        </p>
                        <h1 className="truncate capitalize text-base font-semibold text-neutral-900 sm:text-lg">
                            {userName}
                        </h1>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                       <Link
                            href={route("auditlog.index")}
                            className="relative grid h-10 w-10 place-items-center rounded-xl bg-neutral-100 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                            aria-label="Audit Log"
                            title="Audit Log"
                        >
                            <Bell className="h-5 w-5" />
                            <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                        </Link>

                        {/* <button
                            type="button"
                            className="hidden h-10 w-10 place-items-center rounded-xl text-neutral-500 transition hover:bg-neutral-100 bg-neutral-100 hover:text-neutral-900 sm:grid"
                            aria-label="Pesan masuk"
                        >
                            <Inbox className="h-5 w-5" />
                        </button> */}

                        <div className="mx-1 hidden h-8 w-px bg-neutral-200 sm:block" />

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setProfileOpen((value) => !value)
                                }
                                className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-neutral-100"
                                aria-expanded={profileOpen}
                                aria-haspopup="menu"
                            >
                                <div className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg">
                                    <AvatarDisplay employeeName={userName} />
                                </div>
                                <div className="hidden max-w-36 text-left md:block">
                                    <p className="truncate capitalize text-sm font-semibold text-neutral-800">
                                        {userName}
                                    </p>
                                    <p className="truncate text-xs text-neutral-500">
                                        {displayRole}
                                    </p>
                                </div>
                                <ChevronDown
                                    className={`hidden h-4 w-4 text-neutral-400 transition-transform md:block ${
                                        profileOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            {profileOpen && (
                                <div
                                    className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl shadow-neutral-200/60"
                                    role="menu"
                                >
                                    <div className="flex items-center gap-3 border-b border-neutral-100 px-2 py-3">
                                        <div className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg">
                                            <AvatarDisplay
                                                employeeName={userName}
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate capitalize text-sm font-semibold text-neutral-800">
                                                {userName}
                                            </p>
                                            <p className="truncate text-xs text-neutral-500">
                                                {user?.email || displayRole}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href="/profile"
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-gray-700 transition hover:bg-gray-100"
                                        role="menuitem"
                                    >
                                        <User className="h-4 w-4" />
                                        Profil
                                    </Link>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-rose-600 transition hover:bg-rose-50"
                                        role="menuitem"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Keluar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="min-w-0 relative z-20">
                    <div className="p-4 sm:p-6 lg:p-4">{children}</div>
                </main>
            </div>
        </div>
    );
}
