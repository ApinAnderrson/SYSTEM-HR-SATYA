<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ResetNominative extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:reset-nominative';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $resetDateUsers = User::whereNotNull('update_nominative_at')
            ->where('update_nominative_at', '<=', now())
            ->get();

        if($resetDateUsers->isEmpty()){
            $this->info('No reset found.');
            return Command::SUCCESS;
        }

        foreach ($resetDateUsers as $key => $user) {
            $user->update([
                "update_nominative" => 0,
                'update_nominative_at' => null,
            ]);
        }
    }
}
