<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Member: ikut terhapus saat group dihapus
        Schema::table('calendar_group_members', function (Blueprint $table) {
            $table->dropForeign(['group_id']);

            $table->foreign('group_id')
                ->references('id')->on('calendar_group_events')
                ->cascadeOnDelete();
        });

        // Agenda: dilepas dari group (group_id jadi null) saat group dihapus
        Schema::table('calendars', function (Blueprint $table) {
            $table->dropForeign(['group_id']);

            $table->unsignedBigInteger('group_id')->nullable()->change();

            $table->foreign('group_id')
                ->references('id')->on('calendar_group_events')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        // Kembalikan ke kondisi semula (tanpa aturan on delete)
        Schema::table('calendar_group_members', function (Blueprint $table) {
            $table->dropForeign(['group_id']);
            $table->foreign('group_id')->references('id')->on('calendar_group_events');
        });

        Schema::table('calendars', function (Blueprint $table) {
            $table->dropForeign(['group_id']);
            $table->foreign('group_id')->references('id')->on('calendar_group_events');
        });
    }
};