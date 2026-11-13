<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NotificationH3HolidayReminder extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $recipientName,
        public string $holidayTitle,
        public string $holidayCategory,
        public string $holidayDate,
        public ?string $description = null
    ) {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $formattedName = ucwords(strtolower($this->recipientName));
        $formattedDate = \Illuminate\Support\Carbon::parse($this->holidayDate)->locale('id')->isoFormat('D MMMM YYYY');

        $mail = (new MailMessage)
            ->subject("Pemberitahuan H-3 {$this->holidayCategory}: {$this->holidayTitle}")
            ->greeting("Halo, {$formattedName}")
            ->line("Melalui surat elektronik ini, kami ingatkan bahwa 3 hari lagi terdapat {$this->holidayCategory} **{$this->holidayTitle}**.")
            ->line("**Rincian Informasi:**")
            ->line("• **Agenda:** {$this->holidayTitle}")
            ->line("• **Kategori:** {$this->holidayCategory}")
            ->line("• **Tanggal:** {$formattedDate}");

        if (!empty($this->description)) {
            $mail->line("• **Keterangan:** {$this->description}");
        }

        return $mail
            ->line('Mohon untuk dapat menyesuaikan jadwal pekerjaan dan agenda kegiatan Anda mendatangi hari libur tersebut.')
            ->salutation("Hormat kami,\n**HR Department - BPR SATYA**");
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'holiday_title' => $this->holidayTitle,
            'holiday_date' => $this->holidayDate,
        ];
    }
}