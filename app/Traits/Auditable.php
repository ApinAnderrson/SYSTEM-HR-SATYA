<?php

namespace App\Traits;

use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Model;

/**
 * Add `use Auditable;` to any model to log its create, update and delete
 * automatically.
 *
 * Note: model events only fire for Eloquent calls like $model->save(),
 * $model->update(), $model->delete(). Mass queries such as
 * Nasabah::where(...)->update([...]) are NOT logged.
 */
trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(function (Model $model) {
            AuditLogger::log('created', $model, null, $model->getAttributes());
        });

        static::updated(function (Model $model) {
            $changes = $model->getChanges();
            unset($changes['updated_at']);

            if (empty($changes)) {
                return;
            }

            $old = array_intersect_key($model->getOriginal(), $changes);

            AuditLogger::log('updated', $model, $old, $changes);
        });

        static::deleted(function (Model $model) {
            AuditLogger::log('deleted', $model, $model->getOriginal(), null);
        });
    }
}
