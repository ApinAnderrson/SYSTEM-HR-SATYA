import { ArrowUpRight, Download, FileText, Play, Video } from "lucide-react";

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

export default function LearnAndGrowCard({ resource }) {
    const config = typeConfig[resource.type] || typeConfig.document;
    const TypeIcon = config.icon;
    const isVideo = resource.type === "video";

    const getYoutubeId = (url = "") => {
        console.log(url)
        const match = url.match(
            /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&?/]+)/,
        );
        return match?.[1] || null;
    };

    const fullUrl = `https://www.youtube.com/embed/${getYoutubeId(resource.url)}?playlist=${getYoutubeId(resource.url)}&loop=1`;

    const getGoogleDriveId = (url = "") => {
        console.log("URL:", url);

        // Lakukan pencocokan regex
        const match = url.match(/\/d\/([^/]+)|[?&]id=([^&]+)/);

        // Cek apakah match null (tidak ada yang cocok)
        if (!match) {
            console.log("ID Google Drive tidak ditemukan / URL tidak valid");
            return null;
        }

        // Ambil indeks ke-1 atau ke-2 dengan aman
        const fileId = match[1] ?? match[2] ?? null;
        console.log("File ID:", fileId);

        return fileId;
    };

    const driveId = getGoogleDriveId(resource.url);

    const thumbnailUrl = driveId
        ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`
        : "/images/pdf-placeholder.png";

    console.log(resource, driveId, thumbnailUrl);

    return (
        /* 
           REMOVED: sm:min-w-[30rem] min-w-80 max-w-md
           ADDED: h-full (keeps cards uniform height in a grid)
        */
        <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-200/60">
            {/* Preview */}
            <div className="relative aspect-video w-full overflow-hidden bg-neutral-100 shrink-0">
                {isVideo ? (
                    <>
                        <iframe
                            src={fullUrl}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 grid place-items-center bg-black/20 pointer-events-none">
                            <div className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-neutral-900 shadow-lg">
                                <Play className="ml-1 h-6 w-6 fill-current" />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                        <img
                            src={thumbnailUrl}
                            alt={`Preview ${resource.title}`}
                            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                            onError={(e) => {
                                e.target.onerror = null; // Prevents infinite looping if the fallback also fails
                                e.target.src =
                                    "https://placehold.co/600x400/f5f5f5/a3a3a3?text=No+Preview";
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                        <span className="absolute left-4 top-4 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 shadow-sm">
                            PDF
                        </span>

                        <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0"
                            aria-label={`Buka ${resource.title}`}
                        />
                    </div>
                )}

                <span
                    className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${config.style}`}
                >
                    <TypeIcon className="h-3.5 w-3.5" />
                    {config.label}
                </span>
            </div>

            {/* Information */}
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    {resource.category}
                </p>

                <h3 className="mt-2 text-base sm:text-lg font-semibold leading-snug text-neutral-900 line-clamp-2">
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
                            <p className="mt-0.5 text-xs text-neutral-500">
                                {new Date(resource.createAt).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </p>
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
                                    Unduh
                                    <Download className="h-4 w-4 shrink-0" />
                                </>
                            )}
                        </a>
                    </div>
                </div>
            </div>
        </article>
    );
}
