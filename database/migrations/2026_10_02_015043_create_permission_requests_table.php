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
        Schema::create('permission_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_by')->constrained('users');
            $table->date('permission_date_from');
            $table->date('permission_date_to');
            $table->time('permission_time_from');
            $table->time('permission_time_to');
            $table->text('purpose_of_permission');
            $table->text('address');
            $table->string('telp_num');
            $table->string('status');
            $table->string('submitted_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('permission_requests');
    }
};
