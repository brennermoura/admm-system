<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$maxBytes = 3 * 1024 * 1024;
$configPath = dirname(__DIR__, 2) . '/private/upload-config.php';
$config = is_file($configPath) ? require $configPath : [];
$supabaseUrl = rtrim((string)($config['supabase_url'] ?? ''), '/');
$anonKey = (string)($config['anon_key'] ?? '');
$uploadDir = (string)($config['upload_dir'] ?? (dirname(__DIR__) . '/upload'));

function send_json(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function sanitize_segment(?string $value, string $fallback): string
{
    $raw = trim((string)($value ?: $fallback));
    $normalized = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $raw);
    $safe = strtolower((string)$normalized);
    $safe = preg_replace('/[^a-z0-9-]+/', '-', $safe) ?: '';
    $safe = trim($safe, '-');

    return $safe !== '' ? $safe : $fallback;
}

function request_header(string $name): string
{
    $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
    return (string)($_SERVER[$key] ?? '');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(404, ['error' => 'Rota não encontrada.']);
}

if ($supabaseUrl === '' || $anonKey === '') {
    send_json(500, ['error' => 'Supabase não configurado no servidor de upload.']);
}

$authHeader = request_header('Authorization');
if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
    send_json(401, ['error' => 'Login necessário para enviar imagem.']);
}

$contentType = (string)($_SERVER['CONTENT_TYPE'] ?? '');
if (stripos($contentType, 'image/webp') === false) {
    send_json(415, ['error' => 'Envie a imagem já compactada em WebP.']);
}

$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > $maxBytes) {
    send_json(400, ['error' => 'A imagem precisa ter até 3MB.']);
}

$token = trim($matches[1]);
$curl = curl_init($supabaseUrl . '/auth/v1/user');
curl_setopt_array($curl, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'apikey: ' . $anonKey,
        'Authorization: Bearer ' . $token,
    ],
    CURLOPT_TIMEOUT => 12,
]);
$authResponse = curl_exec($curl);
$authStatus = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
$curlError = curl_error($curl);
curl_close($curl);

if ($authResponse === false || $curlError !== '' || $authStatus < 200 || $authStatus >= 300) {
    send_json(401, ['error' => 'Sessão inválida para upload.']);
}

$body = file_get_contents('php://input');
if ($body === false || $body === '') {
    send_json(400, ['error' => 'Imagem vazia.']);
}

if (strlen($body) > $maxBytes) {
    send_json(400, ['error' => 'A imagem precisa ter até 3MB.']);
}

$folder = sanitize_segment(request_header('x-upload-folder'), 'imagens');
$name = sanitize_segment(request_header('x-upload-name'), 'imagem');
$targetDir = rtrim($uploadDir, '/') . '/' . $folder;
$fileName = (string)round(microtime(true) * 1000) . '-' . $name . '.webp';
$targetPath = $targetDir . '/' . $fileName;

if (!is_dir($targetDir) && !mkdir($targetDir, 0775, true)) {
    send_json(500, ['error' => 'Não foi possível criar a pasta de upload.']);
}

if (file_put_contents($targetPath, $body, LOCK_EX) === false) {
    send_json(500, ['error' => 'Não foi possível salvar a imagem.']);
}

chmod($targetPath, 0664);

send_json(201, [
    'url' => '/upload/' . $folder . '/' . $fileName,
]);
