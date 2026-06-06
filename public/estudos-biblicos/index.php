<?php
declare(strict_types=1);

$configPath = dirname(__DIR__, 2) . '/private/upload-config.php';
$config = is_file($configPath) ? require $configPath : [];
$supabaseUrl = rtrim((string)($config['supabase_url'] ?? ''), '/');
$anonKey = (string)($config['anon_key'] ?? '');
$siteUrl = rtrim((string)($config['site_url'] ?? 'https://admm.com.br'), '/');
$siteName = 'AD Ministério Missionário';
$defaultImage = $siteUrl . '/logo.png';
$indexPath = __DIR__ . '/../index.html';

function html_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function read_app_html(string $indexPath): string
{
    if (is_file($indexPath)) {
        $html = file_get_contents($indexPath);

        if ($html !== false && $html !== '') {
            return $html;
        }
    }

    return '<!DOCTYPE html><html lang="pt-br"><head></head><body><div id="root"></div></body></html>';
}

function article_slug_from_request(): string
{
    $slug = trim((string)($_GET['slug'] ?? ''));

    if ($slug === '') {
        $path = parse_url((string)($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
        $prefix = '/estudos-biblicos/';

        if (is_string($path) && substr($path, 0, strlen($prefix)) === $prefix) {
            $slug = trim(substr($path, strlen($prefix)), '/');
        }
    }

    return preg_match('/^[a-z0-9-]+$/', $slug) ? $slug : '';
}

function supabase_get_study(string $supabaseUrl, string $anonKey, string $slug): ?array
{
    if ($supabaseUrl === '' || $anonKey === '' || $slug === '') {
        return null;
    }

    $query = http_build_query([
        'select' => 'title,slug,summary,cover_image_url,published_at,author_name,category_label',
        'slug' => 'eq.' . $slug,
        'is_active' => 'eq.true',
        'limit' => '1',
    ]);

    $curl = curl_init($supabaseUrl . '/rest/v1/bible_studies?' . $query);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'apikey: ' . $anonKey,
            'Authorization: Bearer ' . $anonKey,
            'Accept: application/json',
        ],
        CURLOPT_TIMEOUT => 8,
    ]);

    $response = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if ($response === false || $status < 200 || $status >= 300) {
        return null;
    }

    $payload = json_decode($response, true);

    return is_array($payload) && isset($payload[0]) && is_array($payload[0])
        ? $payload[0]
        : null;
}

function absolute_url(?string $value, string $siteUrl, string $fallback): string
{
    $url = trim((string)$value);

    if ($url === '' || $url === '/logo.png') {
        return $fallback;
    }

    if (preg_match('/^https?:\/\//i', $url)) {
        return $url;
    }

    return $siteUrl . '/' . ltrim($url, '/');
}

function inject_article_seo(string $html, array $study, string $siteUrl, string $siteName, string $defaultImage): string
{
    $title = trim((string)($study['title'] ?? 'Estudo Bíblico'));
    $description = trim((string)($study['summary'] ?? 'Estudo bíblico da AD Ministério Missionário.'));
    $slug = trim((string)($study['slug'] ?? ''));
    $author = trim((string)($study['author_name'] ?? $siteName));
    $category = trim((string)($study['category_label'] ?? 'Estudo Bíblico'));
    $publishedAt = trim((string)($study['published_at'] ?? ''));
    $canonicalUrl = $siteUrl . '/estudos-biblicos/' . $slug;
    $image = absolute_url((string)($study['cover_image_url'] ?? ''), $siteUrl, $defaultImage);
    $fullTitle = $title . ' | ' . $siteName;

    $schema = [
        '@context' => 'https://schema.org',
        '@type' => 'Article',
        'headline' => $title,
        'description' => $description,
        'image' => [$image],
        'author' => [
            '@type' => 'Organization',
            'name' => $author !== '' ? $author : $siteName,
        ],
        'publisher' => [
            '@type' => 'Organization',
            'name' => $siteName,
            'logo' => [
                '@type' => 'ImageObject',
                'url' => $siteUrl . '/logo.png',
            ],
        ],
        'mainEntityOfPage' => $canonicalUrl,
    ];

    if ($publishedAt !== '') {
        $schema['datePublished'] = $publishedAt;
        $schema['dateModified'] = $publishedAt;
    }

    $seoTags = "\n"
        . '    <title>' . html_escape($fullTitle) . "</title>\n"
        . '    <meta name="description" content="' . html_escape($description) . "\" />\n"
        . '    <link rel="canonical" href="' . html_escape($canonicalUrl) . "\" />\n"
        . '    <meta property="og:site_name" content="' . html_escape($siteName) . "\" />\n"
        . "    <meta property=\"og:locale\" content=\"pt_BR\" />\n"
        . "    <meta property=\"og:type\" content=\"article\" />\n"
        . '    <meta property="og:title" content="' . html_escape($fullTitle) . "\" />\n"
        . '    <meta property="og:description" content="' . html_escape($description) . "\" />\n"
        . '    <meta property="og:url" content="' . html_escape($canonicalUrl) . "\" />\n"
        . '    <meta property="og:image" content="' . html_escape($image) . "\" />\n"
        . '    <meta property="og:image:alt" content="' . html_escape($title) . "\" />\n"
        . "    <meta property=\"og:image:width\" content=\"1200\" />\n"
        . "    <meta property=\"og:image:height\" content=\"630\" />\n"
        . ($publishedAt !== '' ? '    <meta property="article:published_time" content="' . html_escape($publishedAt) . "\" />\n" : '')
        . ($author !== '' ? '    <meta property="article:author" content="' . html_escape($author) . "\" />\n" : '')
        . ($category !== '' ? '    <meta property="article:section" content="' . html_escape($category) . "\" />\n" : '')
        . "    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n"
        . '    <meta name="twitter:title" content="' . html_escape($fullTitle) . "\" />\n"
        . '    <meta name="twitter:description" content="' . html_escape($description) . "\" />\n"
        . '    <meta name="twitter:image" content="' . html_escape($image) . "\" />\n"
        . '    <script id="article-schema" type="application/ld+json">' . json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "</script>\n";

    $patterns = [
        '/\s*<title>.*?<\/title>\s*/is',
        '/\s*<meta\s+name=["\']description["\'][^>]*>\s*/i',
        '/\s*<link\s+rel=["\']canonical["\'][^>]*>\s*/i',
        '/\s*<meta\s+property=["\']og:(site_name|locale|type|title|description|url|image|image:alt|image:width|image:height)["\'][^>]*>\s*/i',
        '/\s*<meta\s+property=["\']article:(published_time|author|section)["\'][^>]*>\s*/i',
        '/\s*<meta\s+name=["\']twitter:(card|title|description|image)["\'][^>]*>\s*/i',
        '/\s*<script\s+id=["\']article-schema["\'][^>]*>.*?<\/script>\s*/is',
    ];

    $html = preg_replace($patterns, "\n", $html) ?: $html;

    return str_replace('<head>', '<head>' . $seoTags, $html);
}

$html = read_app_html($indexPath);
$slug = article_slug_from_request();
$study = supabase_get_study($supabaseUrl, $anonKey, $slug);

if ($study !== null) {
    $html = inject_article_seo($html, $study, $siteUrl, $siteName, $defaultImage);
}

header('Content-Type: text/html; charset=utf-8');
echo $html;
