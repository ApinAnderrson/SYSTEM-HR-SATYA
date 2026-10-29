<x-mail::message>
{{-- Header Greeting / Title --}}
# @if (!empty($greeting))
    {{ $greeting }}
@else
    @if (($level ?? 'info') === 'error')
        @lang('Request Rejected')
    @elseif (($level ?? 'info') === 'success')
        @lang('Request Approved')
    @else
        @lang('Hello!')
    @endif
@endif


{{-- Dynamic Status Badge (Optional) --}}
@if (isset($level) || isset($status))
<?php
    $currentStatus = $status ?? ($level === 'error' ? 'rejected' : ($level === 'success' ? 'approved' : 'pending'));
    
    [$badgeBg, $badgeColor] = match (strtolower($currentStatus)) {
        'approved', 'success' => ['#d1fae5', '#065f46'], // Green
        'rejected', 'error'   => ['#fee2e2', '#991b1b'], // Red
        default               => ['#f3f4f6', '#1f2937'], // White / Gray
    };
?>
<div style="background-color: {{ $badgeBg }}; color: {{ $badgeColor }}; border: 1px solid #e5e7eb; padding: 10px 14px; border-radius: 6px; font-weight: bold; text-align: center; margin: 15px 0;">
    STATUS: {{ strtoupper($currentStatus) }}
</div>
@endif

{{-- Intro Lines --}}
@foreach ($introLines as $line)
{{ $line }}

@endforeach

{{-- Key-Value Details Table (Optional) --}}
@if (!empty($details) && is_array($details))
<table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
    @foreach ($details as $label => $value)
        @if (!empty($value))
        <tr>
            <td style="padding: 6px 0; color: #6b7280; font-weight: bold; width: 35%;">{{ $label }}:</td>
            <td style="padding: 6px 0; color: #111827;">{{ $value }}</td>
        </tr>
        @endif
    @endforeach
</table>
@endif

{{-- Action Button --}}
@isset($actionText)
<?php
    $buttonColor = $color ?? match ($level ?? 'primary') {
        'success', 'error' => $level,
        default => 'primary',
    };
?>
<x-mail::button :url="$actionUrl" :color="$buttonColor">
{{ $actionText }}
</x-mail::button>
@endisset

{{-- Outro Lines --}}
@foreach ($outroLines as $line)
{{ $line }}

@endforeach

{{-- Salutation --}}
@if (!empty($salutation))
{{ $salutation }}
@else
@lang('Regards,')<br>
{{ config('app.name') }}
@endif

{{-- Subcopy --}}
@isset($actionText)
<x-slot:subcopy>
@lang(
    "If you're having trouble clicking the \":actionText\" button, copy and paste the URL below\n".
    'into your web browser:',
    [
        'actionText' => $actionText,
    ]
) <span class="break-all">[{{ $displayableActionUrl }}]({{ $actionUrl }})</span>
</x-slot:subcopy>
@endisset
</x-mail::message>