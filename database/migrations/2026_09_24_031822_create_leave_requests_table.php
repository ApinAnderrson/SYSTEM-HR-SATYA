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
        Schema::create('leave_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('leave_type_id')-> constrained('leave_types');
            $table->unsignedSmallInteger('total_days');
            $table->boolean('is_block_leave');
            $table->string('leave_details');
            $table->timestamp('submitted_at')->useCurrent();
            $table->date('start_date');
            $table->date('return_to_work_date');
            $table->foreignId('substitute_user_id')->nullable()->constrained('users');
            $table->text('handover_notes')->nullable();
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
            $table->text('rejection_note')->nullable();
            $table->timestamps();

            $table->index([
                'status',
                'current_approval_stage',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('leave_requests');
    }
};
