"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Plus,
    Clock3,
} from "lucide-react";
import { router, usePage } from "@inertiajs/react";

const DAYS_OF_WEEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTH_NAMES = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

export const MonthCalendar = ({
        setIsModalOpen,
        setSelectedDate,
        // setSelectedEvent,
        events = [],
        leaves = [],
        employeeBirthdays = [],
        permissions = [],
        setPage,
    }) => {
    const user = usePage().props.auth?.user;
    const today = new Date();
    const [currentYear, setCurrentYear] = useState(() => today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(() => today.getMonth());
    const [accessable, setAccessable] = useState(false)
    const monthlyLeave = leaves.filter((e) => (e.start_date).split('-')[1] == currentMonth + 1)
    const monthlyBirthday = employeeBirthdays.filter((e) => (e.birth_date)?.split('-')[1] == currentMonth + 1)
    const monthlyPermission = permissions.filter((e) => (e.permission_date_from)?.split('-')[1] == currentMonth + 1)

    useEffect(() => {
        if(user.position_name === 'HRD' || user.position_name === 'Admin'){
            setAccessable(true)
        }
    }, [user, accessable])

    // console.log(permissions, monthlyPermission, currentMonth + 1);

    const monthOptions = useMemo(
        () => MONTH_NAMES.map((name, index) => ({ name, value: `${index}` })),
        [],
    );

    // console.log(currentYear)

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            const prevMonth = 11;
            const prevYear = currentYear - 1;
            
            setCurrentMonth(prevMonth);
            setCurrentYear(prevYear);

            router.get(route('calendar.index'), {
                month: prevMonth,
                year: prevYear,
            }, {
                preserveState:true,
                preserveScroll:true
            })
        } else {
            const prevMonth = currentMonth - 1
            setCurrentMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {

            const nextMonth = 0;
            const nextYear = currentYear + 1;

            setCurrentMonth(nextMonth);
            setCurrentYear(nextYear);

            router.get(route('calendar.index'), {
                month: nextMonth,
                year: nextYear
            }, {
                preserveState: true,
                preserveScroll:true,
            })
        } else {
            const nextMonth = currentMonth + 1;
            setCurrentMonth(nextMonth);
        }
    };

    const handleTodayClick = () => {
        const now = new Date();
        setCurrentYear(now.getFullYear());
        setCurrentMonth(now.getMonth());
    };

    const handleDayClick = (day, month, yr) => {
        if (user.position_name !== "HRD" && user.position_name !== 'Admin') return;
        // if (!onClick) return;
        const formattedMonth = String(month + 1).padStart(2,'0')
        const formattedDay = String(day).padStart(2,'0')
        setIsModalOpen(true);
        setSelectedDate(`${yr}-${formattedMonth}-${formattedDay}`)
        // setSelectedEvent('')
        // console.log(day,month.length(),yr)
        // onClick(day, month, yr);
    };

    // Build the grid cells for the selected month
    const calendarCells = useMemo(() => {
        const days = [];
        const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
        const daysInCurrentMonth = new Date(
            currentYear,
            currentMonth + 1,
            0,
        ).getDate();
        const daysInPrevMonth = new Date(
            currentYear,
            currentMonth,
            0,
        ).getDate();

        // Previous month filler days
        for (let i = 0; i < firstDayOfWeek; i++) {
            const dayNum = daysInPrevMonth - firstDayOfWeek + 1 + i;
            const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
            const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
            days.push({
                day: dayNum,
                month: prevMonth,
                year: prevYear,
                isCurrentMonth: false,
            });
        }

        // Current month days
        for (let day = 1; day <= daysInCurrentMonth; day++) {
            days.push({
                day,
                month: currentMonth,
                year: currentYear,
                isCurrentMonth: true,
            });
        }

        // Next month filler days to complete rows
        const totalCells = Math.ceil(days.length / 7) * 7;
        const remainingDays = totalCells - days.length;
        for (let day = 1; day <= remainingDays; day++) {
            const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
            const nextYear =
                currentMonth === 11 ? currentYear + 1 : currentYear;
            days.push({
                day,
                month: nextMonth,
                year: nextYear,
                isCurrentMonth: false,
            });
        }

        return days;
    }, [currentYear, currentMonth]);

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

    return (
        <div className="space-y-6">
            {/* Brand Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-[#282B64] text-white shadow-lg shadow-[#282B64]/10">
                <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#F0C653]/20 blur-2xl pointer-events-none" />
                <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#4698C2]/20 blur-2xl pointer-events-none" />

                <div className="relative flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:px-8 sm:py-7">
                    <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-[#F0C653] backdrop-blur">
                            <CalendarIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 text-xs font-medium text-white/65">
                                <span>Kalender Kerja</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                                <span className="text-white">Bulanan</span>
                            </div>
                            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                                {MONTH_NAMES[currentMonth]} {currentYear}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-end gap-5 ">
                        {(user.position_name === "HRD" || user.position_name === 'Admin') && (
                            <button
                                onClick={setPage}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#F0C653] focus:ring-offset-2 focus:ring-offset-[#282B64]"
                            >
                                <Plus className="w-4 h-4" />
                                Add Group
                            </button>
                        )}
                        

                        {/* Quick Date Display */}
                        <div className="flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 backdrop-blur">
                            <Clock3 className="h-5 w-5 text-[#F0C653]" />
                            <div>
                                <p className="text-[11px] text-white/65">
                                    Hari ini
                                </p>
                                <p className="text-xs font-semibold sm:text-sm">
                                    {today.getDate()}{" "}
                                    {MONTH_NAMES[today.getMonth()]}{" "}
                                    {today.getFullYear()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Calendar Card */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                {/* Navigation & Controls */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Custom Month Dropdown */}
                        <div className="relative">
                            <select
                                aria-label="Pilih Bulan"
                                value={`${currentMonth}`}
                                onChange={(e) =>
                                    setCurrentMonth(
                                        parseInt(e.target.value, 10),
                                    )
                                }
                                className="cursor-pointer rounded-xl border border-neutral-200 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-neutral-800 outline-none transition hover:border-[#484D91] focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                            >
                                {monthOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.name}
                                    </option>
                                ))}
                            </select>
                            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-neutral-400" />
                        </div>

                        <button
                            onClick={handleTodayClick}
                            type="button"
                            className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 active:scale-95"
                        >
                            Hari Ini
                        </button>

                        {/* {onAddEvent && (
                            <button
                                onClick={onAddEvent}
                                type="button"
                                className="flex items-center gap-2 rounded-xl bg-[#484D91] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#484D91]/20 transition hover:bg-[#3B407E] active:scale-95"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Tambah Agenda</span>
                            </button>
                        )} */}
                    </div>

                    {/* Month Steppers */}
                    <div className="flex items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 p-1">
                        <button
                            onClick={handlePrevMonth}
                            className="grid h-8 w-8 place-items-center rounded-lg text-neutral-600 transition hover:bg-white hover:text-neutral-900 hover:shadow-xs active:scale-95"
                            aria-label="Bulan sebelumnya"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="min-w-28 text-center text-xs font-semibold text-neutral-700">
                            {MONTH_NAMES[currentMonth].slice(0, 3)}{" "}
                            {currentYear}
                        </span>
                        <button
                            onClick={handleNextMonth}
                            className="grid h-8 w-8 place-items-center rounded-lg text-neutral-600 transition hover:bg-white hover:text-neutral-900 hover:shadow-xs active:scale-95"
                            aria-label="Bulan berikutnya"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Days Header */}
                <div className="grid grid-cols-7 border-b border-neutral-100 pb-3 text-center text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    {DAYS_OF_WEEK.map((day, idx) => (
                        <div
                            key={day}
                            className={
                                idx === 0 || idx === 6 ? "text-rose-400" : ""
                            }
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Day Grid */}
                <div className="mt-3 grid grid-cols-7 gap-2">
                    {calendarCells.map((item, index) => {
                        const isToday =
                            today.getFullYear() === item.year &&
                            today.getMonth() === item.month &&
                            today.getDate() === item.day;

                        const cellDataStr = `${item.year}-${String(item.month + 1).padStart(2, "0")}-${String(item.day).padStart(2, "0")}`;

                        const haveEvent = events.filter((e) => {
                            if (!e || !e.date) return;

                            return e.date === cellDataStr;
                        });

                        // console.log(permissions);

                        const targetTime = new Date(cellDataStr);
                        const matchedRange = monthlyLeave.filter((range) => {
                            if (!range) return;
                            const startTime = new Date(
                                range.start_date,
                            ).getTime();
                            const returnWork = new Date(
                                range.return_to_work_date,
                            ).getTime();
                            return (
                                targetTime >= startTime &&
                                targetTime < returnWork
                            );
                        });

                        const haveBirthday = monthlyBirthday.filter((e) => {
                            const [year, month, day] = e.birth_date.split("-");
                            if (!e || !e.birth_date) return;
                            // console.log(month,day,year);
                            if (month == item.month + 1 && day == item.day) {
                                // console.l
                                return e;
                            }
                            return;
                        });

                        const havePermissions = monthlyPermission.filter(
                            (range) => {
                                if (!range) return;
                                // console.log(range)
                                const startTime = new Date(
                                    range.permission_date_from,
                                ).getTime();
                                const returnWork = new Date(
                                    range.permission_date_to,
                                ).getTime();
                                return (
                                    targetTime >= startTime &&
                                    targetTime < returnWork
                                );
                            },
                        );

                        console.log(havePermissions);
                        // const haveLeave = monthlyLeave.filter((e) => {
                        // if()
                        // })

                        return (
                            <div
                                key={`${item.year}-${item.month}-${item.day}-${index}`}
                                onClick={() =>
                                    handleDayClick(
                                        item.day,
                                        item.month,
                                        item.year,
                                    )
                                }
                                className={`group relative flex min-h-[96px] flex-col justify-between rounded-xl border p-2.5 transition sm:min-h-[112px] ${
                                    item.isCurrentMonth
                                        ? "cursor-pointer border-neutral-200 bg-white hover:border-[#484D91] hover:shadow-sm"
                                        : "cursor-default border-transparent bg-neutral-50/60 text-neutral-300"
                                } ${isToday ? "border-[#484D91]/40 bg-[#484D91]/[0.02]" : ""}`}
                            >
                                {/* Header: Date Number + Add hover */}
                                <div className="flex items-center justify-between">
                                    <span
                                        className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-semibold transition ${
                                            isToday
                                                ? "bg-[#484D91] text-white shadow-sm"
                                                : item.isCurrentMonth
                                                  ? "text-neutral-800 group-hover:text-[#484D91]"
                                                  : "text-neutral-400"
                                        }`}
                                    >
                                        {item.day}
                                    </span>

                                    {item.isCurrentMonth && accessable && (
                                        <button
                                            type="button"
                                            className="opacity-0 transition group-hover:opacity-100 text-neutral-400 hover:text-[#484D91]"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>

                                {/* Event indicators slot */}
                                <div className="mt-1 flex-1 space-y-1 overflow-hidden">
                                    {/* Highlight for Today badge */}
                                    {isToday && (
                                        <span className="inline-block rounded-md bg-[#F0C653]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#80630C]">
                                            Hari ini
                                        </span>
                                    )}
                                    {haveEvent.length > 0 && (
                                        <div className="mt-1 space-y-1">
                                            {haveEvent.map((e) => (
                                                <div key={e.id}>
                                                    {e.category === "Libur" && (
                                                        <div className="bg-red-200 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                            <div className="bg-red-500 w-2 h-2 rounded-full"></div>
                                                            <span className="inline-block rounded-md text-[10px] font-semibold text-red-900">
                                                                {e.title}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {e.category === "Event" && (
                                                        <div className="bg-sky-100 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                            <div className="bg-sky-500 w-2 h-2 rounded-full"></div>
                                                            <span className="inline-block rounded-md text-[10px] font-semibold text-sky-900">
                                                                {e.title}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {e.category ===
                                                        "Birthday" && (
                                                        <div className="bg-amber-100 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                            <div className="bg-amber-400 w-2 h-2 rounded-full"></div>
                                                            <span className="inline-block rounded-md text-[10px] font-semibold text-amber-900">
                                                                {e.title}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {matchedRange?.length > 0 && (
                                        <div className="mt-1 space-y-1">
                                            {matchedRange.map((e) => (
                                                <div key={e.id}>
                                                    <div className="bg-pink-200 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                        <div className="bg-pink-500 w-2 h-2 rounded-full"></div>
                                                        <span className="inline-block rounded-md text-[10px] font-semibold capitalize text-pink-900">
                                                            {getShortName(
                                                                e
                                                                    .user_leave_request
                                                                    .name,
                                                            )}{" "}
                                                            ● Cuti
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {haveBirthday?.length > 0 && (
                                        <div className="mt-1 space-y-1">
                                            {haveBirthday.map((e) => (
                                                <div key={e.id}>
                                                    <div className="bg-amber-100 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                        <div className="bg-amber-400 w-2 h-2 rounded-full"></div>
                                                        <span className="inline-block rounded-md text-[10px] font-semibold capitalize text-amber-900">
                                                            {getShortName(
                                                                e.name,
                                                            )}{" "}
                                                            ● Birthday
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {havePermissions?.length > 0 && (
                                        <div className="mt-1 space-y-1">
                                            {havePermissions.map((e) => (
                                                <div key={e.id}>
                                                    <div className="bg-indigo-100 px-1.5 py-0.5 flex items-center gap-2 rounded-full">
                                                        <div className="bg-indigo-400 w-2 h-2 rounded-full"></div>
                                                        <span className="inline-block rounded-md text-[10px] font-semibold capitalize text-indigo-900">
                                                            {getShortName(
                                                                e
                                                                    .user_permission_request
                                                                    .name,
                                                            )}{" "}
                                                            ● Izin/Sakit
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
