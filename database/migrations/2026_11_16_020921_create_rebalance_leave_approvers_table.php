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
        Schema::create('rebalance_leave_approvers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rebalance_leave_id')->constrained('rebalance_leaves');
            $table->foreignId('approver_id')->constrained('users');
            $table->unsignedTinyInteger('step_order');
            $table->string('status', 20)->default('waiting');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rebalance_leave_approvers');
    }
};
