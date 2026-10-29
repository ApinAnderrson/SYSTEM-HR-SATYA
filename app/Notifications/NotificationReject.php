<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NotificationReject extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $rejectorName,
        public string $rejectorPosition,
        public string $employeeName,
        public string $type,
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
        $formattedName = ucwords(strtolower($this->rejectorName));
        $employeeName = ucwords(strtolower($this->employeeName));

        // dd($this->rejectorPosition, $formattedName);

        return (new MailMessage)
            ->error() // bisa juga pake ->level('error') untuk validasi di email.blade.php nya nanti di bagian $level
            ->subject('Pengajuan Izin Ditolak')
            ->greeting('Halo ' . $employeeName . ',')
            ->line('Pengajuan ' . $this->type . ' Anda telah ditinjau dan ditolak.')
            ->line('**Ditolak Oleh:** ' . $formattedName)
            ->line('**Jabatan:** ' . $this->rejectorPosition)
            ->action('Lihat Detail Pengajuan', url('http://192.176.111.16/history-cuti'))
            ->line('Jika Anda memiliki pertanyaan mengenai keputusan ini, silakan hubungi atasan Anda.');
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
