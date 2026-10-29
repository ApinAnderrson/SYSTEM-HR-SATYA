<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LeaveRequest extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $applicantName, 
        public string $leaveType,
        public string $totalDays,
        public string $startDate,
        public string $returnDate,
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
        $applicantName = ucwords(strtolower($this->applicantName));

         return (new MailMessage)
            ->subject("Pengajuan Cuti Baru: {$applicantName}")
            ->greeting("Yth. Bapak/Ibu {$formattedName},")
            ->line("Karyawan **{$applicantName}** telah mengajukan permohonan cuti baru yang membutuhkan persetujuan Anda.")
            ->line("**Rincian Pengajuan Cuti:**")
            ->line("• **Jenis Cuti:** {$this->leaveType}")
            ->line("• **Durasi:** {$this->totalDays} Hari")
            ->line("• **Tanggal Mulai:** {$this->startDate}")
            ->line("• **Tanggal Masuk Kerja:** {$this->returnDate}")
            ->action('Tinjau & Disetujui', $this->approvalUrl)
            ->line('Mohon untuk segera meninjau dan memberikan tanggapan melalui sistem HR Management System SATYA.')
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


