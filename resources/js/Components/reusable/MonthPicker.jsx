import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/*
 * Month picker that matches the app design.
 *
 * <MonthPicker value="2026-10" onChange={(value) => ...} />
 *
 * - value / onChange use the "YYYY-MM" format (same as <input type="month">)
 * - max (optional): "YYYY-MM", months after it are disabled. Defaults to this month.
 */

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const MONTHS_LONG = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function parse(value) {
    const match = /^(\d{4})-(\d{2})$/.exec(value ?? "");
    if (!match) return null;
    return { year: Number(match[1]), month: Number(match[2]) };
}

function toValue(year, month) {
    return `${year}-${String(month).padStart(2, "0")}`;
}

function currentMonth() {
    const now = new Date();
    return toValue(now.getFullYear(), now.getMonth() + 1);
}

export default function MonthPicker({ value, onChange, max, className = "" }) {
    const selected = parse(value);
    const today = parse(currentMonth());
    const limit = parse(max ?? currentMonth());

    const [open, setOpen] = useState(false);
    const [year, setYear] = useState(selected?.year ?? today.year);
    const ref = useRef(null);

    // Show the selected year whenever the popup opens
    useEffect(() => {
        if (open) setYear(selected?.year ?? today.year);
    }, [open]);

    // Close on click outside or Escape
    useEffect(() => {
        if (!open) return;

        function handleClick(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        function handleKey(e) {
            if (e.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    function isDisabled(month) {
        if (!limit) return false;
        return year > limit.year || (year === limit.year && month > limit.month);
    }

    function pick(month) {
        onChange?.(toValue(year, month));
        setOpen(false);
    }

    const label = selected
        ? `${MONTHS_LONG[selected.month - 1]} ${selected.year}`
        : "Pilih bulan";

    return (
        <div ref={ref} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="dialog"
                aria-expanded={open}
                className={`flex h-11 w-full items-center gap-2 rounded-xl border bg-white pl-3.5 pr-3 py-3 mt-2 text-left text-sm transition ${
                    open
                        ? "border-[#484D91] ring-1 ring-[#484D91] focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10"
                        : "border-neutral-200 hover:border-neutral-400"
                }`}
    //             const inputClass =
    // "mt-2 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

            >
                <CalendarDays className="h-4 w-4 shrink-0 text-neutral-400" />
                <span
                    className={`flex-1 truncate ${selected ? "text-neutral-900" : "text-neutral-400"}`}
                >
                    {label}
                </span>
                <ChevronDown
                    className={`h-4 w-4 shrink-0 text-neutral-400 transition ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-label="Pilih bulan"
                    className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl"
                >
                    {/* YEAR */}
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setYear((y) => y - 1)}
                            aria-label="Tahun sebelumnya"
                            className="grid h-8 w-8 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-sm font-semibold text-neutral-900">{year}</span>
                        <button
                            type="button"
                            onClick={() => setYear((y) => y + 1)}
                            disabled={limit && year >= limit.year}
                            aria-label="Tahun berikutnya"
                            className="grid h-8 w-8 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 disabled:cursor-not-allowed disabled:text-neutral-200 disabled:hover:bg-transparent"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* MONTHS */}
                    <div className="grid grid-cols-3 gap-1.5">
                        {MONTHS.map((name, index) => {
                            const month = index + 1;
                            const isSelected =
                                selected?.year === year && selected?.month === month;
                            const isToday = today.year === year && today.month === month;
                            const disabled = isDisabled(month);

                            return (
                                <button
                                    key={name}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => pick(month)}
                                    className={`h-10 rounded-xl text-sm transition ${
                                        isSelected
                                            ? "bg-[#282B64] font-semibold text-white"
                                            : disabled
                                              ? "cursor-not-allowed text-neutral-300"
                                              : isToday
                                                ? "font-semibold text-[#484D91] ring-1 ring-inset ring-[#484D91]/30 hover:bg-[#484D91]/5"
                                                : "text-neutral-700 hover:bg-neutral-100"
                                    }`}
                                >
                                    {name}
                                </button>
                            );
                        })}
                    </div>

                    {/* FOOTER */}
                    <div className="mt-3 flex justify-end border-t border-neutral-100 pt-3">
                        <button
                            type="button"
                            onClick={() => {
                                onChange?.(currentMonth());
                                setOpen(false);
                            }}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#484D91] transition hover:bg-[#484D91]/5"
                        >
                            Bulan ini
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}