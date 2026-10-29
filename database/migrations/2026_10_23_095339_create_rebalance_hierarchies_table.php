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
        Schema::create('rebalance_hierarchies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hierarchy_id')->constrained('employee_hierarchies');
            $table->foreignId('requestor_id')->constrained('users');
            $table->foreignId('approve_by')->constrained('users');
            $table->integer('amount_before');
            $table->integer('amount_after');
            $table->string('status');
            $table->string('reason');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rebalance_hierarchies');
    }
};
