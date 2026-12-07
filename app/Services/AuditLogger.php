<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class AuditLogger
{
    /**
     * Fields that must never be written to the audit log.
     */
    protected static array $hidden = [
        'password',
        'pin',
        'remember_token',
        'token',
        'api_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    /**
     * Record one audit log entry.
     *
     * Usage:
     *   AuditLogger::log('login');
     *   AuditLogger::log('export', $nasabah);
     *   AuditLogger::log('approved', $loan, ['status' => 'pending'], ['status' => 'approved']);
     */
    public static function log(
        string $event,
        ?Model $model = null,
        ?array $oldValues = null,
        ?array $newValues = null,
    ): AuditLog {
        return AuditLog::create([
            'user_id'        => Auth::id(),
            'event'          => $event,
            'auditable_type' => $model ? $model->getMorphClass() : null,
            'auditable_id'   => $model ? (string) $model->getKey() : null,
            'old_values'     => static::clean($oldValues),
            'new_values'     => static::clean($newValues),
            'ip_address'     => Request::ip(),
        ]);
    }

    /**
     * Remove sensitive fields. Returns null if nothing is left.
     */
    protected static function clean(?array $values): ?array
    {
        if (empty($values)) {
            return null;
        }

        $values = array_diff_key($values, array_flip(static::$hidden));

        return empty($values) ? null : $values;
    }
}
