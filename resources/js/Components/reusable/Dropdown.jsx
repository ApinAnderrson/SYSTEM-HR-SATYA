import { useEffect, useRef, useState } from "react";
import { Field } from "./Field";
import AvatarDisplay from "./Avatar";

const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#484D91] focus:ring-4 focus:ring-[#484D91]/10";

export function Dropdown({
    label,
    list = [],
    data,
    setData,
    errors,
    placeholder = "Pilih opsi",
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selected = list.find((item) => String(item.id) === String(data));

    function handleSelect(id) {
        setData(id);
        setIsOpen(false);
    }

    console.log(list);

    return (
        <Field label={label} required={required} error={errors}>
            <div className="relative" ref={dropdownRef}>
                <input
                    type="text"
                    readOnly
                    className={`${inputClass} capitalize`}
                    placeholder={placeholder}
                    value={selected?.name ?? ""}
                    onClick={() => setIsOpen((open) => !open)}
                />

                {isOpen && (
                    <div className="absolute z-50 mt-1 flex h-fit max-h-64 w-full flex-col overflow-auto rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg">
                        {list.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelect(item.id)}
                                className="w-full rounded-lg flex items-center gap-3 px-4 py-2 text-left text-sm capitalize hover:bg-gray-100"
                            >
                                <p>{item.name}</p>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Field>
    );
}

export function DropdownAvatar({
    label,
    list = [],
    data,
    setData,
    errors,
    placeholder = "Pilih opsi",
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selected = list.find((item) => String(item.id) === String(data));

    function handleSelect(id) {
        setData(id);
        setIsOpen(false);
    }

    return (
        <Field label={label} required={required} error={errors}>
            <div className="relative" ref={dropdownRef}>
                <input
                    type="text"
                    readOnly
                    className={`${inputClass} capitalize`}
                    placeholder={placeholder}
                    value={selected?.name ?? ""}
                    onClick={() => setIsOpen((open) => !open)}
                />

                {isOpen && (
                    <div className="absolute z-50 mt-1 flex h-64 w-full flex-col overflow-auto rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg">
                        {list.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelect(item.id)}
                                className="w-full rounded-lg flex items-center gap-3 px-4 py-2 text-left text-sm capitalize hover:bg-gray-100"
                            >
                                <div className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg">
                                    <AvatarDisplay employeeName={item.name} />
                                </div>

                                <p>{item.name}</p>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Field>
    );
}

export function DropdownString({
    label,
    list = [],
    data,
    setData,
    errors,
    placeholder = "Pilih opsi",
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);


    function handleSelect(item) {
        setData(item);
        setIsOpen(false);
    }

    return (
        <Field label={label} required={required} error={errors}>
            <div className="relative" ref={dropdownRef}>
                <input
                    type="text"
                    readOnly
                    className={`${inputClass} capitalize`}
                    placeholder={placeholder}
                    value={data ?? ""}
                    onClick={() => setIsOpen((open) => !open)}
                />

                {isOpen && (
                    <div className="absolute z-[999] mt-1 flex max-h-64 w-full flex-col overflow-auto rounded-2xl border border-neutral-200 bg-white p-4 shadow-lg">
                        {list.map((item,index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleSelect(item)}
                                className="w-full rounded-lg px-4 py-2 text-left text-sm capitalize hover:bg-gray-100"
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </Field>
    );
}

