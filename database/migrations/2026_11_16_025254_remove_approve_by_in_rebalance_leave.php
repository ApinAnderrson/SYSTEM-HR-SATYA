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
        Schema::table('rebalance_leaves', function (Blueprint $table) {
            // 1. Drop the foreign key constraint first
            $table->dropForeign(['approved_by']);
        
            // 2. Now drop the column
            $table->dropColumn('approved_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rebalance_leaves', function (Blueprint $table) {
            $table->foreignId('approved_by')->constrained('users')->nullable();
        });
    }
};
