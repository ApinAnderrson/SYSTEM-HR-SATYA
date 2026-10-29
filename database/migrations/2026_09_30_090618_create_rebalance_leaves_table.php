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
        Schema::create('rebalance_leaves', function (Blueprint $table) {
            $table->id();
            $table->string('type');
            $table->integer('amount');
            $table->foreignId('request_by')->constrained('users');
            $table->string('hierarchy')->nullable();
            $table->string('adjustment_user')->nullable();
            $table->text('reason')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('approved_by')->constrained('users');
            $table->text('approver_note')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rebalance_leaves');
    }
};
