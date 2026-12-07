import { MonthCalendar } from "@/Components/calendar/ContinuousCalendar";
import { EventModal } from "@/Components/calendar/EventModal";
import Group from "@/Components/calendar/Group";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { router, Head, usePage } from "@inertiajs/react";
import { CalendarIcon, ChevronRight, Clock3, SkipBack } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ({events, leaves, employeeBirthdays, permissions, users, groupEvents}){

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedDate, setSelectedDate] = useState('')
    const [page, setPage] = useState('calendar');
    const user = usePage().props.auth?.user;
    // const [selectedEvent, setSelectedEvent] = useState('')

    const handleCreate = (data, resetAndCloseModal) => {
        console.log(data);
        if(!data) return;
        router.post(route('calendar.store'),
            data
        , {
            preserveScroll: true,

            onSuccess: () => {
                toast.success('Berhasil membuat agenda baru.');
                if(resetAndCloseModal) resetAndCloseModal();
                setIsModalOpen(false);
            },
            onError: (errors) => toast.error(
                errors.from ?? 
                Object.values(errors)[0] ??
                "Gagal membuat agenda baru."
            )
            }
        )
    }

    const handleEdit = (data, resetAndCloseModal) => {
        console.log(data)
        if(!data) return ;
        const id= data.id;
        router.put(route('calendar.update', { id }), data, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Berhasil mengubah agenda.");
                if (resetAndCloseModal) resetAndCloseModal();
                setIsModalOpen(false);
            },
            onError: (errors) =>
                toast.error(
                    errors.from ??
                        Object.values(errors)[0] ??
                        "Gagal mengubah agenda.",
                ),
        });
    }

    const handleDelete = (id) => {
        if (!id) return;

        router.delete(route("calendar.delete", { id }), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Berhasil menghapus agenda.");
                if (resetAndCloseModal) resetAndCloseModal();
                setIsModalOpen(false);
            },
            onError: (errors) =>
                toast.error(
                    errors.from ??
                        Object.values(errors)[0] ??
                        "Gagal menghapus agenda baru.",
                ),
        });
    };

    const selectedEvent = events.filter((e) => e.date === selectedDate);
    
    return (
        <AuthenticatedLayout>
            <Head title="Kalender Satya" />
            {page === "calendar" && (
                <>
                    <MonthCalendar
                        setIsModalOpen={setIsModalOpen}
                        setSelectedDate={setSelectedDate}
                        // setSelectedEvent={setSelectedEvent}
                        events={events}
                        leaves={leaves}
                        employeeBirthdays={employeeBirthdays}
                        permissions={permissions}
                        setPage={() => setPage('group')}
                    />

                    {/* Pop-up Modal with 3 Segments */}
                    <EventModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        initialDate={selectedDate}
                        initialEvent={selectedEvent}
                        events={selectedEvent}
                        onCreate={handleCreate}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        groupEvents={groupEvents}
                    />
                </>
            )}
            {page === 'group' && (
                <Group
                    setPage={() => setPage('calendar')}
                    users={users}
                    groupEvents={groupEvents}
                />
            )}
            {/* <div className="flex items-center justify-center"> */}
            {/* <div className="max-w-7xl"> */}

            {/* </div> */}
            {/* </div> */}
        </AuthenticatedLayout>
    );
}