<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$configPath = dirname(__DIR__, 2) . '/private/upload-config.php';
$config = is_file($configPath) ? require $configPath : [];
$supabaseUrl = rtrim((string)($config['supabase_url'] ?? ''), '/');
$anonKey = (string)($config['anon_key'] ?? '');
$serviceRoleKey = (string)($config['service_role_key'] ?? '');
$fromEmail = (string)($config['mail_from'] ?? 'contatos@admm.com.br');
$fromName = (string)($config['mail_from_name'] ?? 'ADMM');
$siteUrl = rtrim((string)($config['site_url'] ?? 'https://admm.com.br'), '/');
$adminLimit = 3;

function send_json(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function request_header(string $name): string
{
    $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
    return (string)($_SERVER[$key] ?? '');
}

function supabase_request(string $method, string $url, string $key, ?array $body = null): array
{
    $headers = [
        'apikey: ' . $key,
        'Authorization: Bearer ' . $key,
        'Content-Type: application/json',
    ];

    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 15,
    ]);

    if ($body !== null) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE));
    }

    $response = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $error = curl_error($curl);
    curl_close($curl);

    if ($response === false || $error !== '') {
        return ['status' => 0, 'body' => null, 'error' => $error ?: 'Falha ao comunicar com Supabase.'];
    }

    $payload = json_decode($response, true);

    return [
        'status' => $status,
        'body' => is_array($payload) ? $payload : [],
        'error' => '',
    ];
}

function generate_password(int $length = 14): string
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    $max = strlen($alphabet) - 1;
    $password = '';

    for ($index = 0; $index < $length; $index += 1) {
        $password .= $alphabet[random_int(0, $max)];
    }

    return $password;
}

function send_welcome_email(string $to, string $password, string $siteUrl, string $fromEmail, string $fromName): bool
{
    $adminUrl = $siteUrl . '/admin?tab=account';
    $subject = 'Convite de acesso ao painel ADMM';
    $body = "Olá!\n\n"
        . "Seu acesso ao painel administrativo da ADMM foi criado.\n\n"
        . "Acesse: {$adminUrl}\n"
        . "E-mail: {$to}\n"
        . "Senha provisória: {$password}\n\n"
        . "Depois de entrar, acesse a aba Conta e troque sua senha.\n\n"
        . "Se você não esperava este convite, ignore esta mensagem.";

    $headers = [
        'From: ' . $fromName . ' <' . $fromEmail . '>',
        'Reply-To: ' . $fromEmail,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];

    $safeFrom = filter_var($fromEmail, FILTER_VALIDATE_EMAIL) ? $fromEmail : '';
    $parameters = $safeFrom !== '' ? '-f' . $safeFrom : '';

    return mail($to, $subject, $body, implode("\r\n", $headers), $parameters);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(404, ['error' => 'Rota não encontrada.']);
}

if ($supabaseUrl === '' || $anonKey === '' || $serviceRoleKey === '') {
    send_json(500, ['error' => 'Cadastro de administradores não configurado no servidor.']);
}

$authHeader = request_header('Authorization');
if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
    send_json(401, ['error' => 'Login necessário para cadastrar administrador.']);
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
    send_json(401, ['error' => 'Sessão inválida para cadastrar administrador.']);
}

$authUser = json_decode((string)$authResponse, true);
$isAdmin = is_array($authUser)
    && (string)($authUser['app_metadata']['role'] ?? '') === 'admin';

if (!$isAdmin) {
    send_json(403, ['error' => 'Apenas administradores podem cadastrar novos acessos.']);
}

$payload = json_decode((string)file_get_contents('php://input'), true);
$email = strtolower(trim((string)($payload['email'] ?? '')));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(400, ['error' => 'Informe um e-mail válido.']);
}

$usersResponse = supabase_request('GET', $supabaseUrl . '/auth/v1/admin/users?per_page=100&page=1', $serviceRoleKey);
if ($usersResponse['status'] < 200 || $usersResponse['status'] >= 300) {
    send_json(500, ['error' => 'Não foi possível verificar os administradores existentes.']);
}

$users = is_array($usersResponse['body']['users'] ?? null) ? $usersResponse['body']['users'] : [];
$activeUsers = array_values(array_filter($users, static function (array $user): bool {
    return empty($user['deleted_at'])
        && (string)($user['app_metadata']['role'] ?? '') === 'admin';
}));

$existingAdmins = array_values(array_filter($activeUsers, static function (array $user) use ($email): bool {
    return strtolower((string)($user['email'] ?? '')) === $email;
}));

$existingUsers = array_values(array_filter($users, static function (array $user) use ($email): bool {
    return empty($user['deleted_at'])
        && strtolower((string)($user['email'] ?? '')) === $email;
}));

if (count($existingAdmins) === 0 && count($activeUsers) >= $adminLimit) {
    send_json(400, ['error' => 'Limite de 3 administradores atingido.']);
}

$password = generate_password();
$message = 'Novo acesso cadastrado e enviado por e-mail.';

if (count($existingAdmins) > 0 || count($existingUsers) > 0) {
    $existingUser = count($existingAdmins) > 0 ? $existingAdmins[0] : $existingUsers[0];
    $existingUserId = (string)($existingUser['id'] ?? '');
    if ($existingUserId === '') {
        send_json(500, ['error' => 'Não foi possível identificar o usuário existente.']);
    }

    $updateResponse = supabase_request('PUT', $supabaseUrl . '/auth/v1/admin/users/' . rawurlencode($existingUserId), $serviceRoleKey, [
        'password' => $password,
        'email_confirm' => true,
        'app_metadata' => [
            'role' => 'admin',
        ],
        'user_metadata' => [
            'updated_by' => 'admm-panel',
        ],
    ]);

    if ($updateResponse['status'] < 200 || $updateResponse['status'] >= 300) {
        $responseMessage = (string)($updateResponse['body']['message'] ?? 'Não foi possível atualizar o acesso existente.');
        send_json(500, ['error' => $responseMessage]);
    }

    $message = count($existingAdmins) > 0
        ? 'Nova senha provisória enviada para o administrador cadastrado.'
        : 'Acesso existente atualizado e senha provisória enviada por e-mail.';
} else {
    $createResponse = supabase_request('POST', $supabaseUrl . '/auth/v1/admin/users', $serviceRoleKey, [
        'email' => $email,
        'password' => $password,
        'email_confirm' => true,
        'app_metadata' => [
            'role' => 'admin',
        ],
        'user_metadata' => [
            'created_by' => 'admm-panel',
        ],
    ]);

    if ($createResponse['status'] < 200 || $createResponse['status'] >= 300) {
        $responseMessage = (string)($createResponse['body']['message'] ?? 'Não foi possível criar o novo acesso.');
        send_json(500, ['error' => $responseMessage]);
    }
}

if (!send_welcome_email($email, $password, $siteUrl, $fromEmail, $fromName)) {
    send_json(500, ['error' => 'Acesso criado, mas o servidor não conseguiu enviar o e-mail.']);
}

send_json(201, [
    'message' => $message,
    'admins_count' => count($existingAdmins) > 0 ? count($activeUsers) : count($activeUsers) + 1,
    'admins_limit' => $adminLimit,
]);
