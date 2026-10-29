<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NotificationMutationAdjustment extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $requestor,
        public string $adjustmentType,
        public string $amount,
        public string $targetOfChange,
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
        $formattedApprover = ucwords(strtolower($notifiable->name ?? 'Bapak/Ibu'));
        $applicantName = ucwords(strtolower($this->requestor));
        $targetOfChange = ucwords(strtolower($this->targetOfChange));

        return (new MailMessage)
            ->subject("Pemberitahuan Persetujuan Penyesuaian Saldo Cuti: {$applicantName}")
            ->greeting("Yth. Bapak/Ibu {$formattedApprover},")
            ->line("Melalui surat elektronik ini, kami memberitahukan bahwa terdapat permohonan **Penyesuaian Saldo Cuti** yang diajukan oleh **{$applicantName}** dan memerlukan peninjauan serta persetujuan Anda.")
            ->line("**Rincian Permohonan Penyesuaian:**")
            ->line("• **Pemohon:** {$applicantName}")
            ->line("• **Target Perubahan:** {$targetOfChange}")
            ->line("• **Jenis Penyesuaian:** {$this->adjustmentType}")
            ->line("• **Jumlah Penyesuaian:** {$this->amount} hari")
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
