<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NotificationPermissionRequest extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $permissionEmployeeName,
        public string $startDate,
        public string $endDate,
        public string $startTime,
        public string $endTime,
        public string $purpose,
        public string $approvalUrl,
    )
    {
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
        $formattedName = ucwords(strtolower($notifiable->name));
        $applicantName = ucwords(strtolower($this->permissionEmployeeName));

        return (new MailMessage)
            ->subject("Pengajuan Izin/Sakit Baru: {$applicantName}")
            ->greeting("Yth. Bapak/Ibu {$formattedName},")
            ->line("Karyawan **{$applicantName}** telah mengajukan permohonan IZIN/SAKIT baru yang membutuhkan persetujuan Anda.")
            ->line("**Rincian Pengajuan Cuti:**")
            ->line("• **Jenis Cuti:** izin/sakit")
            ->line("• **Tanggal:** {$this->startDate} hingga {$this->endDate} Hari")
            ->line("• **Jam:** Jam {$this->startTime} hingga {$this->startTime}")
            ->line("• **Tujuan:** {$this->purpose}")
            ->action('Tinjau & Disetujui', $this->approvalUrl)
            ->line('Mohon kesediaan Bapak/Ibu untuk memeriksa kelayakan permohonan tersebut dan memberikan tindak lanjut melalui sistem HR Management System SATYA.')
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
            //
        ];
    }
}
