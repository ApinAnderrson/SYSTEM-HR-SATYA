import { useEffect, useRef, useState } from "react";
import { Field } from "./Field";
import AvatarDisplay from "./Avatar";
import { ChevronDown } from "lucide-react";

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

export function DropdownGroup({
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

    console.log(list[0].id, data)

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

    const targetId = String(
        typeof data === "object" && data !== null ? data.id : data,
    );

    const selected = list.find((item) => String(item.id) === targetId);



    function handleSelect(id) {
        setData(id);
        setIsOpen(false);
    }

    // console.log(list);

    return (
        <Field label={label} required={required} error={errors}>
            <div className="relative" ref={dropdownRef}>
                <input
                    type="text"
                    readOnly
                    className={`${inputClass} capitalize`}
                    placeholder={placeholder}
                    value={selected?.group_name ?? ""}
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
                                <p>{item.group_name}</p>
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
    netralAnswer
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
                        {netralAnswer && (
                            <button
                                key={"kosong"}
                                type="button"
                                onClick={() => handleSelect('')}
                                className="w-full rounded-lg flex items-center gap-3 px-4 py-2 text-left text-sm capitalize hover:bg-gray-100"
                            >
                                <div className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-lg">
                                    {/* <AvatarDisplay employeeName={''} /> */}
                                </div>
                                <p>Kosongkan Karyawan</p>
                            </button>
                        )}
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
        netralAnswer
    }) {
        const [isOpen, setIsOpen] = useState(false);
        const dropdownRef = useRef(null);

        console.log(list, data)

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
                            {netralAnswer && (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleSelect('')}
                                    className="w-full rounded-lg px-4 py-2 text-left text-sm capitalize hover:bg-gray-100"
                                >
                                    Kosong
                                </button>
                            )}
                            {list.map((item, index) => (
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

export function DropdownAvatarMultipleEmployee({
    label,
    list = [],
    data,
    setData,
    setRemoveData,
    errors,
    placeholder = "Pilih opsi",
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // console.log(data);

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

    const selected = data.selectedUsers;
    const selectedId = data.selectedUsers.map(e => e.user_id);

    console.log(list.map((e) => selectedId.includes(e.id)));
    
    function handleSelect(item) {
        // console.log(selected.contains(item.id));
        const isExist = selected.some(user => String(user.user_id) === String(item.id))
        if(isExist){
            console.log('ada cuk')
            setRemoveData(item);
        } else{
            setData(item);
        }
    }

    return (
        <Field label={label} required={required} error={errors}>
            <div className="relative" ref={dropdownRef}>
                <div
                    className={`${inputClass} min-h-[42px] h-auto flex items-center gap-2 flex-wrap cursor-pointer`}
                    onClick={() => setIsOpen((open) => !open)}
                >
                    {selected?.length > 0 ? (
                        <>
                            {selected.slice(0, 3).map((e) => (
                                <span
                                    key={e.id}
                                    className="inline-flex capitalize items-center bg-gray-100 border border-gray-200 text-gray-700 px-3 py-1 rounded-full text-xs whitespace-nowrap"
                                >
                                    {e.username}
                                </span>
                            ))}

                            {selected.length > 3 && (
                                <span className="inline-flex items-center bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                                    +{selected.length - 3} lainnya
                                </span>
                            )}
                        </>
                    ) : (
                        <span className="text-gray-400">
                            {placeholder || "Pilih Karyawan"}
                        </span>
                    )}
                </div>

                {isOpen && (
                    <div className="absolute z-50 mt-1 gap-1 flex h-64 w-full flex-col overflow-auto rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg">
                        {list.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelect(item)}
                                className={`${selectedId.includes(item.id) ? "bg-indigo-100 hover:bg-indigo-200" : "hover:bg-gray-100"} w-full rounded-lg flex items-center gap-3 px-4 py-2 text-left text-sm capitalize `}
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

