<?php
declare(strict_types=1);

$rootDir = dirname(__DIR__);
$privateDir = __DIR__;
$envPath = $privateDir . '/.env';

function admm_local_env(string $key, string $fallback = ''): string
{
    global $envPath;

    $envValue = getenv($key);
    if (is_string($envValue) && $envValue !== '') {
        return $envValue;
    }

    if (!is_file($envPath)) {
        return $fallback;
    }

    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return $fallback;
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }

        [$name, $value] = array_map('trim', explode('=', $line, 2));
        if ($name !== $key) {
            continue;
        }

        return trim($value, "\"'");
    }

    return $fallback;
}

return [
    'supabase_url' => admm_local_env('SUPABASE_URL'),
    'anon_key' => admm_local_env('SUPABASE_ANON_KEY'),
    'service_role_key' => admm_local_env('SUPABASE_SERVICE_ROLE_KEY'),
    'upload_dir' => admm_local_env('ADMM_UPLOAD_DIR', $rootDir . '/public/upload'),
    'site_url' => admm_local_env('ADMM_SITE_URL', 'https://admm.com.br'),
    'mail_from' => admm_local_env('ADMM_MAIL_FROM', 'contatos@admm.com.br'),
    'mail_from_name' => admm_local_env('ADMM_MAIL_FROM_NAME', 'ADMM'),
];
