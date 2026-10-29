<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('leave_adjustments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('submitted_by_user_id')->constrained('users');
            $table->smallInteger('leave_balance_before');
            $table->smallInteger('adjustment_days');
            $table->smallInteger('balance_after')->nullable();
            $table->text('additional_reason');
            $table->date('submitted_date');
            $table->enum('status', [
                'pending',
                'approved',
                'rejected',
                'cancelled',
            ])->default('pending');
            $table->enum('current_approval_stage', [
                'kabag',
                'manajer',
                'direksi',
                'completed',
            ])->default('kabag');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('leave_adjustments');
    }
};
