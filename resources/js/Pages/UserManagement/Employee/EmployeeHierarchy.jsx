import { Dropdown, DropdownAvatar, DropdownString } from "@/Components/reusable/Dropdown";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm } from "@inertiajs/react";
import { AlertTriangle, Edit, Edit2, Edit3, MoreVertical, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function EmployeeHierarchy({
    auth,
    employees,
    positionNameList,
    officeList,
    hierarchies,
}){
    const [popup, setPopup] = useState('');
    const [selectedId, setSelectedId] = useState(0);

const [isDeleting, setIsDeleting] = useState(false);
    // console.log(employees, positionName);
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        positionName: "",
        office: "",
        kabag: "",
        manager: "",
        director_1: "",
        director_2: "",
    });

    console.log(hierarchies, positionNameList);

    function selectedEmployeeData (e_id) {
        return employees.find((item) => String(item.id) === String(e_id))
    } 

    const approvers = [...new Set(
        [data.kabag, data.manager, data.director_1, data.director_2]
            .filter((id) => id !== "" && id !== null)
            .map(String)
    )].map((id) => selectedEmployeeData(id)).filter(Boolean)

    const approval1 = approvers[0];
    const approval2 = approvers[1];

    // console.log(approvers);

    function getApprovers(hierarchy){
        const ids = [
            hierarchy.kabag_user_id,
            hierarchy.manager_user_id,
            hierarchy.director_1_user_id,
            hierarchy.director_2_user_id,
        ];

        return [...new Set(ids.filter((id) => id !== null).map(String))].map(selectedEmployeeData).filter(Boolean).slice(0,2);
    }

    function submit(event){
        event.preventDefault();
        post('/hirarki-karyawan', {
            preserveScroll: true,

            onSuccess: () => {
                reset();
                clearErrors();
                toast.success('Berhasil buat jalur persetujuan baru.');
            },
            onError: (errors) => 
                toast.error(
                    Object.values(errors)[0] ??
                    "Jalur persetujuan gagal dibuat."
                )
        })
    }

    function update(e) {
        e.preventDefault();

        // 1. Cek apakah selectedId ada nilainya
        if (!selectedId) {
            toast.error("ID tidak ditemukan. Silakan pilih data kembali.");
            return;
        }

        // 2. Kirim request dengan parameter id yang sudah dipastikan ada
        router.put(route("hierarchy.update", selectedId), 
            data
        , {
            onSuccess: () => {
                setPopup("");
                setSelectedId(null);
                toast.success("Berhasil update jalur persetujuan.");
            },
        });
    }

    function deleteHierarchy(e, $id) {
        e.preventDefault();
        
        router.delete(route('hierarchy.delete', {id: $id}), {
            onSuccess: () => {
                setPopup("");
                setSelectedId(null);
                toast.success("Berhasil delete quiz.");
            },
        })
    }

    const usedPositions = new Set(hierarchies.map((h)=>h.requester_position_name));

    const positionNameListOptions = positionNameList.filter((item, i) => !usedPositions.has(item));

    console.log(positionNameListOptions);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Hirarki Persetujuan Cuti" />

            <main className="min-h-screen px-4 py-8 font-sans text-slate-900 sm:px-7 lg:px-10">
                <div className="mx-auto max-w-7xl space-y-7">
                    <header className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark">
                                <span className="h-2 w-2 rounded-full bg-brand-primary" />
                                Manajemen SDM
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Hierarki Persetujuan
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                Atur siapa yang menyetujui cuti berdasarkan
                                divisi, kantor, dan jabatan karyawan.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-brand-dark/20 bg-brand-primary/10 px-4 py-3 text-sm text-brand-dark">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-brand-dark shadow-sm">
                                ✓
                            </span>
                            <span>
                                <strong className="block text-base leading-5">
                                    2 tingkat
                                </strong>{" "}
                                persetujuan per cuti
                            </span>
                        </div>
                    </header>

                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.75fr)]">
                        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/20 text-lg text-brand-dark">
                                        ✦
                                    </span>
                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            Buat jalur persetujuan
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            Tentukan jabatan pemohon dan atasan
                                            yang bertanggung jawab.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={submit}>
                                <div className="space-y-7 p-6">
                                    <div>
                                        <div className="mb-4 flex items-center gap-2">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-dark text-xs font-semibold text-white">
                                                1
                                            </span>
                                            <h3 className="text-sm font-semibold text-slate-800">
                                                Data jabatan pemohon
                                            </h3>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <DropdownString
                                                    label={"Jabatan"}
                                                    list={positionNameListOptions}
                                                    data={data.positionName}
                                                    setData={(value) =>
                                                        setData(
                                                            "positionName",
                                                            value,
                                                        )
                                                    }
                                                    errors={errors.positionName}
                                                    placeholder="Pilih Jabatan"
                                                />
                                            </div>
                                            <div>
                                                <DropdownString
                                                    label={"Kantor"}
                                                    list={officeList}
                                                    data={data.office}
                                                    setData={(value) =>
                                                        setData("office", value)
                                                    }
                                                    errors={errors.office}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Kantor"
                                                />
                                            </div>
                                            {/* <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Hierarki
                                            </label>
                                            <div className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800">
                                                Staff{" "}
                                                <span className="text-slate-400">
                                                    ⌄
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Jabatan
                                            </label>
                                            <div className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800">
                                                Staff Operasional{" "}
                                                <span className="text-slate-400">
                                                    ⌄
                                                </span>
                                            </div>
                                        </div> */}
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-100 z-40 pt-6">
                                        <div className="mb-4 flex items-center gap-2">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-dark text-xs font-semibold text-white">
                                                2
                                            </span>
                                            <h3 className="text-sm font-semibold text-slate-800">
                                                Penanggung jawab tiap tingkat
                                            </h3>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <DropdownAvatar
                                                    label={"Kepala Bagian"}
                                                    list={employees}
                                                    data={data.kabag}
                                                    setData={(value) =>
                                                        setData("kabag", value)
                                                    }
                                                    errors={errors.kabag}
                                                    // inputClass={inputClass}
                                                    required={false}
                                                    placeholder="Pilih Approval"
                                                    netralAnswer={true}
                                                />
                                            </div>
                                            <div>
                                                <DropdownAvatar
                                                    label={"Manajer"}
                                                    list={employees}
                                                    data={data.manager}
                                                    setData={(value) =>
                                                        setData(
                                                            "manager",
                                                            value,
                                                        )
                                                    }
                                                    errors={errors.manager}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Approval"
                                                    netralAnswer={true}
                                                />
                                            </div>
                                            <div>
                                                <DropdownAvatar
                                                    label={"Direksi 1"}
                                                    list={employees}
                                                    data={data.director_1}
                                                    setData={(value) =>
                                                        setData(
                                                            "director_1",
                                                            value,
                                                        )
                                                    }
                                                    errors={errors.director_1}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Approval"
                                                    netralAnswer={true}
                                                />
                                            </div>
                                            <div>
                                                <DropdownAvatar
                                                    label={"Direksi 2"}
                                                    list={employees}
                                                    data={data.director_2}
                                                    setData={(value) =>
                                                        setData(
                                                            "director_2",
                                                            value,
                                                        )
                                                    }
                                                    errors={errors.director_2}
                                                    // inputClass={inputClass}
                                                    placeholder="Pilih Approval"
                                                    netralAnswer={true}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                                        <p className="text-xs text-slate-400"></p>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-xl cursor-pointer bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
                                        >
                                            {processing
                                                ? "Menyimpan..."
                                                : "Simpan jalur"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </section>

                        <aside className="space-y-5">
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="mb-5 flex items-center justify-between">
                                    <h2 className="font-semibold text-slate-900">
                                        Pratinjau alur
                                    </h2>
                                    <span className="rounded-full bg-brand-dark/10 px-2.5 py-1 text-xs font-semibold text-brand-dark">
                                        Aktif
                                    </span>
                                </div>
                                <div className="space-y-0">
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-brand-dark">
                                                01
                                            </span>
                                            <span className="my-1 h-9 w-px bg-slate-200" />
                                        </div>
                                        <div className="pt-0.5">
                                            <p className="font-semibold text-slate-800">
                                                {data.positionName}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {data.office}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-dark/10 text-xs font-bold text-brand-dark">
                                                02
                                            </span>
                                            <span className="my-1 h-9 w-px bg-slate-200" />
                                        </div>
                                        <div className="pt-0.5">
                                            <p className="text-xs text-slate-400">
                                                Persetujuan pertama
                                            </p>
                                            <p className="font-semibold text-slate-800 capitalize">
                                                {approval1?.name ?? "Employee"}
                                            </p>
                                            <p className="text-xs text-slate-500 capitalize">
                                                {approval1?.position_name ??
                                                    "Jabatan"}{" "}
                                                ·{" "}
                                                {approval1?.office ?? "Kantor"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-dark text-xs font-bold text-white">
                                            03
                                        </span>
                                        <div className="pt-0.5">
                                            <p className="text-xs text-slate-400">
                                                Persetujuan kedua
                                            </p>
                                            <p className="font-semibold text-slate-800 capitalize">
                                                {approval2?.name ?? "Employee"}
                                            </p>
                                            <p className="text-xs text-slate-500 capitalize">
                                                {approval2?.position_name ??
                                                    "Jabatan"}{" "}
                                                ·{" "}
                                                {approval2?.office ?? "Kantor"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                            <section className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
                                <p className="text-sm font-semibold text-amber-900">
                                    Bagaimana jika atasan tidak ada?
                                </p>
                                <p className="mt-1.5 text-sm leading-6 text-amber-800">
                                    Persetujuan naik ke tingkat berikutnya
                                    sampai dua orang yang berwenang ditemukan.
                                </p>
                            </section>
                        </aside>
                    </div>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Daftar jalur persetujuan
                                </h2>
                                <p className="mt-0.5 text-sm text-slate-500">
                                    Contoh susunan jalur untuk tiap jabatan.
                                </p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                3 jalur
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-6 py-3.5 font-semibold">
                                            Pemohon
                                        </th>
                                        <th className="px-6 py-3.5 font-semibold">
                                            Approval 1
                                        </th>
                                        <th className="px-6 py-3.5 font-semibold">
                                            Approval 2
                                        </th>
                                        <th className="px-6 py-3.5 w-28 text-end font-semibold">
                                            Status
                                        </th>
                                        <th className="px-6 py-3.5 w-10 font-semibold"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {hierarchies.map((hierarchy, i) => {
                                        console.log(hierarchy.id);

                                        const approvers = [
                                            hierarchy.kabag_user_id,
                                            hierarchy.manager_user_id,
                                            hierarchy.director_1_user_id,
                                            hierarchy.director_2_user_id,
                                        ]
                                            .filter(
                                                (id) => id != null && id !== "",
                                            )
                                            .map(String)
                                            .map((id) =>
                                                selectedEmployeeData(id),
                                            );

                                        console.log(approvers);

                                        return (
                                            <tr className="">
                                                <td className="px-6 py-4">
                                                    <strong className="block text-slate-900">
                                                        {
                                                            hierarchy.requester_position_name
                                                        }
                                                    </strong>
                                                    <span className="text-xs text-slate-500">
                                                        {
                                                            hierarchy.requester_office
                                                        }
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 capitalize">
                                                    <strong className="block text-slate-900">
                                                        {approvers[0].name}
                                                    </strong>
                                                    <span className="text-xs text-slate-500">
                                                        {
                                                            approvers[0]
                                                                .position_name
                                                        }
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 capitalize">
                                                    <strong className="block text-slate-900">
                                                        {approvers[1]?.name}
                                                    </strong>
                                                    <span className="text-xs text-slate-500">
                                                        {
                                                            approvers[1]
                                                                ?.position_name
                                                        }
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-end">
                                                    <span className="rounded-full bg-brand-primary/20 px-2.5 py-1 text-xs font-semibold text-brand-dark">
                                                        Aktif
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 align-middle text-center">
                                                    <div className="flex items-center justify-center gap-5">
                                                        <Edit3
                                                            onClick={() => {
                                                                setPopup('edit')
                                                                setData('positionName', hierarchy.requester_position_name)
                                                                setData('office', hierarchy.requester_office)
                                                                setData('kabag', hierarchy.kabag_user_id)
                                                                setData('manager', hierarchy.manager_user_id)
                                                                setData('director_1', hierarchy.director_1_user_id)
                                                                setData('director_2', hierarchy.director_2_user_id)
                                                                setSelectedId(hierarchy.id)
                                                            }}
                                                            className="w-5 h-5"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                setSelectedId(
                                                                    hierarchy.id,
                                                                );
                                                                setPopup(
                                                                    "delete",
                                                                );
                                                            }}
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </main>

            {popup === "edit" && (
                <div
                    onClick={(e) => {
                        // Menutup modal jika klik di luar area card (backdrop)
                        if (e.target === e.currentTarget) {
                            setPopup("");
                            reset()
                        }
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 animate-fade-in"
                >
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/20 text-lg text-brand-dark">
                                    ✦
                                </span>
                                <div>
                                    <h2 className="font-semibold text-slate-900">
                                        Buat jalur persetujuan
                                    </h2>
                                    <p className="text-sm text-slate-500">
                                        Tentukan jabatan pemohon dan atasan yang
                                        bertanggung jawab.
                                    </p>
                                </div>
                                <button onClick={() => {
                                        setPopup('')
                                        reset()
                                    }} className="ml-5 bg-gray-100 hover:bg-gray-200 rounded-lg px-2 py-2">
                                    <X className="w-5 h-5"/>
                                </button>
                            </div>
                        </div>

                        <form onSubmit={update}>
                            <div className="space-y-7 p-6">
                                <div>
                                    <div className="mb-4 flex items-center gap-2">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-dark text-xs font-semibold text-white">
                                            1
                                        </span>
                                        <h3 className="text-sm font-semibold text-slate-800">
                                            Data jabatan pemohon
                                        </h3>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <DropdownString
                                                label={"Jabatan"}
                                                list={positionNameListOptions}
                                                data={data.positionName}
                                                setData={(value) =>
                                                    setData(
                                                        "positionName",
                                                        value,
                                                    )
                                                }
                                                errors={errors.positionName}
                                                placeholder="Pilih Jabatan"
                                            />
                                        </div>
                                        <div>
                                            <DropdownString
                                                label={"Kantor"}
                                                list={officeList}
                                                data={data.office}
                                                setData={(value) =>
                                                    setData("office", value)
                                                }
                                                errors={errors.office}
                                                // inputClass={inputClass}
                                                placeholder="Pilih Kantor"
                                            />
                                        </div>
                                        {/* <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Hierarki
                                            </label>
                                            <div className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800">
                                                Staff{" "}
                                                <span className="text-slate-400">
                                                    ⌄
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Jabatan
                                            </label>
                                            <div className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800">
                                                Staff Operasional{" "}
                                                <span className="text-slate-400">
                                                    ⌄
                                                </span>
                                            </div>
                                        </div> */}
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 z-40 pt-6">
                                    <div className="mb-4 flex items-center gap-2">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-dark text-xs font-semibold text-white">
                                            2
                                        </span>
                                        <h3 className="text-sm font-semibold text-slate-800">
                                            Penanggung jawab tiap tingkat
                                        </h3>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <DropdownAvatar
                                                label={"Kepala Bagian"}
                                                list={employees}
                                                data={data.kabag}
                                                setData={(value) =>
                                                    setData("kabag", value)
                                                }
                                                errors={errors.kabag}
                                                // inputClass={inputClass}
                                                required={false}
                                                placeholder="Pilih Approval"
                                                netralAnswer={true}
                                            />
                                        </div>
                                        <div>
                                            <DropdownAvatar
                                                label={"Manajer"}
                                                list={employees}
                                                data={data.manager}
                                                setData={(value) =>
                                                    setData("manager", value)
                                                }
                                                errors={errors.manager}
                                                // inputClass={inputClass}
                                                placeholder="Pilih Approval"
                                                netralAnswer={true}
                                            />
                                        </div>
                                        <div>
                                            <DropdownAvatar
                                                label={"Direksi 1"}
                                                list={employees}
                                                data={data.director_1}
                                                setData={(value) =>
                                                    setData("director_1", value)
                                                }
                                                errors={errors.director_1}
                                                // inputClass={inputClass}
                                                placeholder="Pilih Approval"
                                                netralAnswer={true}
                                            />
                                        </div>
                                        <div>
                                            <DropdownAvatar
                                                label={"Direksi 2"}
                                                list={employees}
                                                data={data.director_2}
                                                setData={(value) =>
                                                    setData("director_2", value)
                                                }
                                                errors={errors.director_2}
                                                // inputClass={inputClass}
                                                placeholder="Pilih Approval"
                                                netralAnswer={true}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                                    <p className="text-xs text-slate-400"></p>
                                    <button
                                        type="button"
                                        onClick={update}
                                        disabled={processing}
                                        className="rounded-xl cursor-pointer bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
                                    >
                                        {processing
                                            ? "Menyimpan..."
                                            : "Edit jalur"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {popup === "delete" && (
                <div
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !isDeleting) setPopup("");
                    }}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                >
                    <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                            <Trash2 className="h-6 w-6" />
                        </div>

                        <h3 id="delete-title" className="text-lg font-bold text-neutral-900">
                            Hapus Hirarki Ini?
                        </h3>

                        <p className="text-sm leading-relaxed text-neutral-500">
                            Tindakan ini tidak dapat dibatalkan. Jalur persetujuan untuk
                            jabatan ini akan dihapus permanen.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setPopup("")}
                                disabled={isDeleting}
                                className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50"
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={(e) => deleteHierarchy(e, selectedId)}
                                disabled={isDeleting}
                                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                            >
                                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}