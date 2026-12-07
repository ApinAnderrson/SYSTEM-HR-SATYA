import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { Loader2, Trash2 } from "lucide-react";

/**
 * Everything that differs between video and document lives here.
 */
const TYPE_CONFIG = {
    video: {
        label: "Video",
        routeName: "learn-and-grow-video.destroy",
        routeParam: "video",
    },
    document: {
        label: "Dokumen",
        routeName: "learn-and-grow-document.destroy",
        routeParam: "document",
    },
};

// "video" → video, anything else ("pdf", "document", ...) → document
const resolveType = (type) => (type === "video" ? "video" : "document");

/**
 * @param {boolean}  props.open
 * @param {object}   props.resource  { id, type, title }
 * @param {Function} props.onClose
 * @param {number}   [props.currentPage]  current paginator page, so the backend can redirect to a valid page
 */
export default function LearnAndGrowDeletePopup({
    open,
    resource,
    onClose,
    currentPage,
}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const kind = resolveType(resource?.type);
    const config = TYPE_CONFIG[kind];

    // Close with Esc
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && !isDeleting && onClose?.();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, isDeleting]);

    if (!open || !resource) return null;

    const handleDelete = () => {
        if (!resource.id) {
            console.error("Resource has no id:", resource);
            return;
        }

        router.delete(
            route(config.routeName, {
                [config.routeParam]: resource.id,
                ...(currentPage ? { page: currentPage } : {}),
            }),
            {
                preserveScroll: true,
                onStart: () => setIsDeleting(true),
                onSuccess: () => onClose?.(),
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    return (
        <div
            onClick={(e) => {
                if (e.target === e.currentTarget && !isDeleting) onClose?.();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lg-delete-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
            <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                    <Trash2 className="h-6 w-6" />
                </div>

                <h3
                    id="lg-delete-title"
                    className="text-lg font-bold text-neutral-900"
                >
                    Hapus {config.label} Ini?
                </h3>

                <p className="text-sm leading-relaxed text-neutral-500">
                    Tindakan ini tidak dapat dibatalkan.{" "}
                    <span className="font-semibold text-neutral-700">
                        {resource.title || `${config.label} ini`}
                    </span>{" "}
                    akan dihapus permanen.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isDeleting}
                        className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50"
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                    >
                        {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                        {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                    </button>
                </div>
            </div>
        </div>
    );
}
