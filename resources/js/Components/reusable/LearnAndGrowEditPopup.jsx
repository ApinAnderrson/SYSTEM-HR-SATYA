import { useEffect, useState } from "react";
import { useForm } from "@inertiajs/react";
import {
    ExternalLink,
    FileText,
    Loader2,
    Pencil,
    Play,
    X,
} from "lucide-react";
import { DropdownString } from "./Dropdown";

const getYoutubeId = (url = "") => {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([^&?/]+)/,
    );
    return match?.[1] || null;
};

const getGoogleDriveId = (url = "") => {
    const match = url.match(/\/d\/([^/]+)|[?&]id=([^&]+)/);
    if (!match) return null;
    return match[1] ?? match[2] ?? null;
};

const DESCRIPTION_MAX = 255; // matches $table->string('description')

/**
 * Everything that differs between video and document lives here.
 * To support a new type later, add one entry.
 */
const TYPE_CONFIG = {
    video: {
        title: "Edit Video",
        urlField: "video_url",
        urlLabel: "Link Video",
        urlPlaceholder: "https://www.youtube.com/watch?v=...",
        titlePlaceholder: "Contoh: Dasar-dasar Public Speaking",
        descPlaceholder: "Jelaskan singkat isi video ini...",
        invalidUrlMessage: "Link ini sepertinya bukan link YouTube.",
        routeName: "learn-and-grow-video.update",
        routeParam: "video",
        getId: getYoutubeId,
    },
    document: {
        title: "Edit Dokumen",
        urlField: "document_url",
        urlLabel: "Link Dokumen",
        urlPlaceholder: "https://drive.google.com/file/d/.../view",
        titlePlaceholder: "Contoh: SOP Pembukaan Rekening",
        descPlaceholder: "Jelaskan singkat isi dokumen ini...",
        invalidUrlMessage: "Link ini sepertinya bukan link Google Drive.",
        routeName: "learn-and-grow-document.update",
        routeParam: "document",
        getId: getGoogleDriveId,
    },
};

// "video" → video, anything else ("pdf", "document", ...) → document
const resolveType = (type) => (type === "video" ? "video" : "document");

/**
 * @param {boolean}  props.open
 * @param {object}   props.resource  { id, type, title, description, category, url | video_url | document_url }
 * @param {Function} props.onClose
 * @param {string[]} [props.categories]
 */
export default function LearnAndGrowEditPopup({
    open,
    resource,
    onClose,
    categories = ["SOP", "Peraturan", "Sosialisasi"],
}) {
    const kind = resolveType(resource?.type);
    const config = TYPE_CONFIG[kind];

    const {
        data,
        setData,
        put,
        transform,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        title: "",
        description: "",
        url: "", // generic in the UI, renamed to video_url / document_url on submit
        category: "",
    });

    const [previewFailed, setPreviewFailed] = useState(false);

    console.log(resource)

    // Fill the form every time a (new) resource is opened
    useEffect(() => {
        if (open && resource) {
            setData({
                title: resource.title ?? "",
                description: resource.description ?? "",
                url:
                    resource[config.urlField] ?? resource.url ?? "",
                category: resource.category ?? "",
            });
            clearErrors();
        }
    }, [open, resource?.id, kind]);

    // Close with Esc
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && !processing && handleClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, processing]);

    const mediaId = config.getId(data.url);

    useEffect(() => {
        setPreviewFailed(false);
    }, [mediaId]);

    if (!open || !resource) return null;

    const handleClose = () => {
        reset();
        clearErrors();
        onClose?.();
    };

    const submit = (e) => {
        e.preventDefault();

        if (!resource.id) {
            console.error("Resource has no id:", resource);
            return;
        }

        // console.log("Submitting", data, "for resource", resource, config.routeParam, config.routeName);

        // Rename `url` to the column the backend expects
        transform(({ url, ...rest }) => ({
            ...rest,
            [config.urlField]: url,
        }));

        put(route(config.routeName, { [config.routeParam]: resource.id }), {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        });
    };

    // Backend errors come back as video_url / document_url
    const urlError = errors[config.urlField] || errors.url;

    const inputClass = (hasError) =>
        `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:ring-4 ${
            hasError
                ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                : "border-neutral-200 focus:border-[#282B64] focus:ring-[#282B64]/10"
        }`;

    const renderPreview = () => {
        if (kind === "video") {
            return mediaId ? (
                <iframe
                    key={mediaId}
                    src={`https://www.youtube.com/embed/${mediaId}`}
                    title="Preview"
                    allowFullScreen
                    className="h-full w-full"
                />
            ) : (
                <EmptyPreview
                    icon={Play}
                    text="Masukkan link YouTube untuk melihat preview"
                />
            );
        }

        if (mediaId && !previewFailed) {
            return (
                <>
                    <img
                        key={mediaId}
                        src={`https://drive.google.com/thumbnail?id=${mediaId}&sz=w1000`}
                        alt="Preview dokumen"
                        onError={() => setPreviewFailed(true)}
                        className="h-full w-full object-cover object-top"
                    />
                    <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-md ring-1 ring-black/5 transition hover:text-[#282B64]"
                    >
                        Buka
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </>
            );
        }

        console.log(data)

        return (
            <EmptyPreview
                icon={FileText}
                text={
                    mediaId
                        ? 'Preview tidak tersedia. Pastikan akses file diatur ke "Siapa saja yang memiliki link".'
                        : "Masukkan link Google Drive untuk melihat preview"
                }
            />
        );
    };

    return (
        <div
            onClick={(e) => {
                if (e.target === e.currentTarget && !processing) handleClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lg-edit-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 px-4 py-6 backdrop-blur-sm animate-fade-in"
        >
            <form
                onSubmit={submit}
                className="relative flex max-h-[60vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
            >
                {/* Header */}
                <div className="flex items-start gap-4 border-b border-neutral-100 px-6 py-5 sm:px-8">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#282B64]/10 text-[#282B64]">
                        <Pencil className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                        <h3
                            id="lg-edit-title"
                            className="text-lg font-bold text-neutral-900"
                        >
                            {config.title}
                        </h3>
                        <p className="text-sm text-neutral-500">
                            Perbarui informasi materi Learn &amp; Grow.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={processing}
                        aria-label="Tutup"
                        className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-600 disabled:opacity-50"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
                    {/* Preview */}
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-100 ring-1 ring-neutral-200">
                        {renderPreview()}
                    </div>

                    {/* Title */}
                    <Field label="Judul" htmlFor="lg-title" error={errors.title}>
                        <input
                            id="lg-title"
                            type="text"
                            value={data.title}
                            onChange={(e) => setData("title", e.target.value)}
                            placeholder={config.titlePlaceholder}
                            maxLength={255}
                            className={inputClass(errors.title)}
                            autoFocus
                        />
                    </Field>

                    {/* URL */}
                    <Field
                        label={config.urlLabel}
                        htmlFor="lg-url"
                        error={urlError}
                        hint={
                            !urlError && data.url && !mediaId
                                ? config.invalidUrlMessage
                                : null
                        }
                    >
                        <input
                            id="lg-url"
                            type="url"
                            value={data.url}
                            onChange={(e) => setData("url", e.target.value)}
                            placeholder={config.urlPlaceholder}
                            className={inputClass(urlError)}
                        />
                    </Field>

                    {/* Category */}
                    <div className="space-y-1.5">
                        <DropdownString
                            key={`${resource.id}-${data.category}`}
                            label={"Kategori"}
                            list={categories}
                            data={data.category}
                            setData={(value) => setData("category", value)}
                            errors={errors.category}
                            placeholder="Pilih Kategori"
                        />
                    </div>

                    {/* Description */}
                    <Field
                        label="Deskripsi"
                        htmlFor="lg-description"
                        error={errors.description}
                        counter={`${data.description.length}/${DESCRIPTION_MAX}`}
                        counterWarn={data.description.length >= DESCRIPTION_MAX}
                    >
                        <textarea
                            id="lg-description"
                            rows={3}
                            value={data.description}
                            onChange={(e) =>
                                setData("description", e.target.value)
                            }
                            maxLength={DESCRIPTION_MAX}
                            placeholder={config.descPlaceholder}
                            className={`${inputClass(errors.description)} resize-none`}
                        />
                    </Field>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-neutral-100 bg-neutral-50/70 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={processing}
                        className="rounded-xl border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#282B64] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#282B64]/20 transition hover:bg-[#282B64]/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Menyimpan...
                            </>
                        ) : (
                            "Simpan Perubahan"
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

/* ---------- Small helpers ---------- */

function Field({ label, htmlFor, error, hint, counter, counterWarn, children }) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <label
                    htmlFor={htmlFor}
                    className="text-sm font-semibold text-neutral-700"
                >
                    {label} <span className="text-red-500">*</span>
                </label>
                {counter && (
                    <span
                        className={`text-xs ${counterWarn ? "text-red-500" : "text-neutral-400"}`}
                    >
                        {counter}
                    </span>
                )}
            </div>
            {children}
            {error ? (
                <p className="text-xs text-red-600">{error}</p>
            ) : (
                hint && <p className="text-xs text-amber-600">{hint}</p>
            )}
        </div>
    );
}

function EmptyPreview({ icon: Icon, text }) {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-neutral-400">
            <Icon className="h-8 w-8" />
            <p className="text-xs">{text}</p>
        </div>
    );
}
