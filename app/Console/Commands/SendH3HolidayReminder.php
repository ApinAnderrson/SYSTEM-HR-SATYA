<?php

namespace App\Console\Commands;

use App\Models\Calendar;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class SendH3HolidayReminder extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'reminder:h3-holiday';

    /**
     * The console command description.
     */
    protected $description = 'Send email reminder 3 days before a holiday';

    public function handle(NotificationService $notificationService)
    {
        // 1. Get date 3 days from today (YYYY-MM-DD format)
        $h3Date = Carbon::today()->addDays(3)->format('Y-m-d');

        $this->info("Checking for holidays on date (H-3): {$h3Date}");

        // 2. Query your holidays table
        $holidays = Calendar::whereDate('date', $h3Date)
            ->get();

        $users = User::where('is_active', 1)->get();

        if ($holidays->isEmpty()) {
            $this->info("No H-3 holidays found for {$h3Date}.");
            return Command::SUCCESS;
        }

        // 3. Loop through found holidays and send emails
        foreach ($holidays as $holiday) {

            foreach ($users as $key => $user) {
                
                # code...
                $notificationService->sendH3HolidayNotification(
                    $user->id,
                    $holiday,
                );
            }

            $this->info("Successfully sent email for holiday: {$holiday->title}");
        }

        return Command::SUCCESS;
    }
}