import { MonthCalendar } from "@/Components/calendar/ContinuousCalendar";
import { EventModal } from "@/Components/calendar/EventModal";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { router } from "@inertiajs/react";
import { useState } from "react";
import { toast } from "sonner";

export default function ({event}){

    // console.log(event);

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedDate, setSelectedDate] = useState('')
    const [selectedEvent, setSelectedEvent] = useState('')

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

    const handleEdit = () => {

    }

    const handleDelete = () => {

    }
    
    return (
        <AuthenticatedLayout>
            <MonthCalendar 
                setIsModalOpen={setIsModalOpen}
                setSelectedDate={setSelectedDate}
                setSelectedEvent={setSelectedEvent}
                events={event}
            />

            {/* Pop-up Modal with 3 Segments */}
            <EventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialDate={selectedDate}
                initialEvent={selectedEvent}
                events={event}
                onCreate={handleCreate}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </AuthenticatedLayout>
    );
}