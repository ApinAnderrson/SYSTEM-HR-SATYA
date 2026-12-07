import {
    ArrowUpRight,
    BookCheck,
    Download,
    FileText,
    Pencil,
    Play,
    Trash2,
    Video,
} from "lucide-react";

const typeConfig = {
    video: {
        label: "Video",
        icon: Video,
        style: "bg-red-50 text-red-600",
    },
    pdf: {
        label: "PDF",
        icon: FileText,
        style: "bg-orange-50 text-orange-600",
    },
    document: {
        label: "Dokumen",
        icon: FileText,
        style: "bg-blue-50 text-blue-600",
    },
};

const getYoutubeId = (url = "") => {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&?/]+)/,
    );
    return match?.[1] || null;
};

const getGoogleDriveId = (url = "") => {
    const match = url.match(/\/d\/([^/]+)|[?&]id=([^&]+)/);
    if (!match) return null;
    return match[1] ?? match[2] ?? null;
};

/**
 * @param {object}   props.resource
 * @param {Function} [props.onEdit]    (resource) => void
 * @param {Function} [props.onDelete]  (resource) => void
 * @param {boolean}  [props.canManage] show edit/delete buttons (default: true if a handler is passed)
 */
export default function LearnAndGrowCard({
    resource,
    onEdit,
    onDelete,
    canManage = Boolean(onEdit || onDelete),
}) {
    const config = typeConfig[resource.type] || typeConfig.document;
    const TypeIcon = config.icon;
    const isVideo = resource.type === "video";

    const youtubeId = isVideo ? getYoutubeId(resource.url) : null;
    const embedUrl = youtubeId
        ? `https://www.youtube.com/embed/${youtubeId}?playlist=${youtubeId}&loop=1`
        : null;

    const driveId = !isVideo ? getGoogleDriveId(resource.url) : null;
    const thumbnailUrl = driveId
        ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`
        : "/images/pdf-placeholder.png";

    // Stop clicks from reaching the full-cover link underneath
    const handleAction = (e, fn) => {
        e.preventDefault();
        e.stopPropagation();
        fn?.(resource);
    };

    return (
        <article className="group flex max-h-[60vh] w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-200/60">
            {/* Preview */}
            <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-neutral-100">
                {isVideo ? (
                    <>
                        {embedUrl ? (
                            <iframe
                                src={embedUrl}
                                title={resource.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                                allowFullScreen
                                className="h-full w-full"
                            />
                        ) : (
                            <div className="grid h-full w-full place-items-center bg-neutral-900">
                                <Play className="h-10 w-10 text-white/60" />
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <img
                            src={thumbnailUrl}
                            alt={`Preview ${resource.title}`}
                            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                    "https://placehold.co/600x400/f5f5f5/a3a3a3?text=No+Preview";
                            }}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                        <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0"
                            aria-label={`Buka ${resource.title}`}
                        />
                    </>
                )}

                {/* Type badge */}
                <span
                    className={`pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${config.style}`}
                >
                    <TypeIcon className="h-3.5 w-3.5" />
                    {config.label}
                </span>

                {/* Edit / Delete — always visible on touch, fade in on hover on desktop */}
                {canManage && (
                    <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                        {onEdit && (
                            <button
                                type="button"
                                onClick={(e) => handleAction(e, onEdit)}
                                title="Edit"
                                aria-label={`Edit ${resource.title}`}
                                className="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-neutral-700 shadow-md ring-1 ring-black/5 backdrop-blur transition hover:bg-white hover:text-[#282B64] active:scale-95"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                        )}
                        {onDelete && (
                            <button
                                type="button"
                                onClick={(e) => handleAction(e, onDelete)}
                                title="Hapus"
                                aria-label={`Hapus ${resource.title}`}
                                className="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-neutral-700 shadow-md ring-1 ring-black/5 backdrop-blur transition hover:bg-red-50 hover:text-red-600 active:scale-95"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Information */}
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    {resource.category}
                </p>

                <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-neutral-900 sm:text-lg">
                    {resource.title}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-500">
                    {resource.description}
                </p>

                <div className="mt-auto pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-4">
                        <div>
                            <p className="text-xs text-neutral-400">
                                {resource.meta}
                            </p>
                            {resource.createAt && (
                                <p className="mt-0.5 text-xs text-neutral-500">
                                    {new Date(
                                        resource.createAt,
                                    ).toLocaleDateString("id-ID", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            )}
                        </div>

                        <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                        >
                            {isVideo ? (
                                <>
                                    Tonton
                                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                                </>
                            ) : (
                                <>
                                    Baca
                                    <BookCheck className="h-4 w-4 shrink-0" />
                                </>
                            )}
                        </a>
                    </div>
                </div>
            </div>
        </article>
    );
}
