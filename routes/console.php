<?php

use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('reminder:h3-holiday')->dailyAt('09:00')->timezone('Asia/Jakarta');
Schedule::command('app:reset-nominative')->dailyAt('09:00')->timezone('Asia/Jakarta');
