<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NotificationQuizRequest extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $username,
        public string $approver,
        public string $quizTitle,
        public string $approvalUrl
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
        $formattedUsername = ucwords(strtolower($this->username));
        $formattedApprover = ucwords(strtolower($this->approver));
        return (new MailMessage)
            ->subject("Pemberitahuan Pengajuan Mengikuti Quiz: {$formattedUsername}")
            ->greeting("Yth. Bapak/Ibu {$formattedApprover},")
            ->line("Melalui surat elektronik ini, kami memberitahukan bahwa terdapat permohonan **Mengikuti Quiz** yang diajukan oleh **{$formattedUsername}** dan memerlukan peninjauan serta persetujuan Anda.")
            ->line("**Rincian Permohonan Penyesuaian:**")
            ->line("• **Pemohon:** {$formattedUsername}")
            ->line("• **Quiz:** {$this->quizTitle}")
            ->action('Tinjau & Berikan Keputusan', $this->approvalUrl)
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
