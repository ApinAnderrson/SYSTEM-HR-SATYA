<?php

namespace App\Notifications;

use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use function Illuminate\Events\queueable;

class NominativeUpdateNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected string $formattedDate;

    public function __construct(Carbon|string|null $targetDate = null)
    {
        if (is_string($targetDate)) {
            $this->formattedDate = $targetDate;
        } else {
            $date = ($targetDate ?? Carbon::tomorrow())->locale('id');
            $this->formattedDate = $date->translatedFormat('l, d F Y');
        }
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Format notifikasi Email
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Pemberitahuan Pengkinian Data Nominatif (' . $this->formattedDate . ')')
            ->greeting('Halo, ' . $notifiable->name . '!')
            ->line('Diberitahukan bahwa Anda perlu melakukan pengkinian data nominatif karyawan pada esok hari:')
            ->line('**Tanggal:** ' . $this->formattedDate . ' (mulai pukul 08:00 WIB)')
            ->line('Mohon persiapkan dan periksa kembali kelengkapan data pribadi Anda agar dapat segera diperbarui sesuai jadwal.')
            ->action('Buka Halaman Nominatif', url('/nominative/edit'))
            ->line('Terima kasih atas perhatian dan kerja samanya.');
    }

    /**
     * Format notifikasi Lonceng / Database (untuk UI React)
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Jadwal Pengkinian Data Nominatif',
            'message' => "Harap melakukan pengkinian data nominatif pada esok hari ({$this->formattedDate}) mulai pukul 08:00 WIB.",
            'action_url' => '/nominative/edit',
            'type' => 'nominative_update',
        ];
    }
}