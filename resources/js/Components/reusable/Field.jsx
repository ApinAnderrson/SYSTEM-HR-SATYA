export function Field({ label, required = false, hint, error, children }) {
    return (
        <div>
            <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-neutral-800">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </label>
                {hint && (
                    <span className="text-xs text-neutral-400">{hint}</span>
                )}
            </div>
            {children}
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        </div>
    );
}
