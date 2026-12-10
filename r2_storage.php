<?php
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}
require_once __DIR__ . '/env_config.php';

use Aws\S3\S3Client;
use Aws\Exception\AwsException;

/**
 * Formats an exception into a non-empty diagnostic string for error logs.
 */
function formatR2Exception(\Throwable $e): string
{
    $parts = [];

    if ($e instanceof AwsException) {
        $awsCode = $e->getAwsErrorCode();
        $awsMsg  = $e->getAwsErrorMessage();
        $status  = $e->getStatusCode();

        if ($awsCode) {
            $parts[] = "AWS Code: {$awsCode}";
        }
        if ($status) {
            $parts[] = "HTTP {$status}";
        }
        if ($awsMsg) {
            $parts[] = $awsMsg;
        }
    }

    $msg = trim($e->getMessage());
    if ($msg !== '' && !in_array($msg, $parts, true)) {
        $parts[] = $msg;
    }

    if (empty($parts)) {
        $parts[] = get_class($e) . ' (no message returned)';
    } else {
        $parts[] = '[' . get_class($e) . ']';
    }

    return implode(' | ', $parts);
}

/**
 * Resolves an optional custom CA bundle path if configured or found in XAMPP.
 */
function resolveR2CaBundle(): ?string
{
    $configured = trim((string) hive_config('R2_CA_BUNDLE', ''));
    if ($configured !== '' && is_file($configured)) {
        return $configured;
    }

    $xamppCa = 'C:\\xampp\\php\\extras\\ssl\\cacert.pem';
    if (DIRECTORY_SEPARATOR === '\\' && is_file($xamppCa)) {
        return $xamppCa;
    }

    return null;
}

/**
 * Returns true when Cloudflare R2 object storage credentials are configured.
 */
function isR2Configured(): bool
{
    $endpoint = trim((string) hive_config('R2_ENDPOINT', ''));
    $key      = trim((string) hive_config('R2_ACCESS_KEY_ID', ''));
    $secret   = trim((string) hive_config('R2_SECRET_ACCESS_KEY', ''));
    $bucket   = trim((string) hive_config('R2_BUCKET_NAME', ''));

    return $endpoint !== ''
        && strpos($endpoint, 'your_cloudflare_account_id') === false
        && $key !== '' && $key !== 'your_r2_access_key_id'
        && $secret !== '' && $secret !== 'your_r2_secret_access_key'
        && $bucket !== '';
}

/**
 * Returns a singleton S3Client configured for Cloudflare R2.
 */
function getR2Client(): S3Client
{
    static $client = null;

    if ($client === null) {
        $config = [
            'region'                  => 'auto',
            'version'                 => 'latest',
            'endpoint'                => rtrim(trim((string) hive_config('R2_ENDPOINT', '')), '/'),
            'use_path_style_endpoint' => true,
            'credentials'             => [
                'key'    => trim((string) hive_config('R2_ACCESS_KEY_ID', '')),
                'secret' => trim((string) hive_config('R2_SECRET_ACCESS_KEY', '')),
            ],
        ];

        $caBundle = resolveR2CaBundle();
        if ($caBundle !== null) {
            $config['http'] = ['verify' => $caBundle];
        }

        $client = new S3Client($config);
    }

    return $client;
}

/**
 * Uploads a temporary uploaded file ($_FILES['...']['tmp_name']) to Cloudflare R2
 * (or returns a safe inline data URI for small images only if UPLOAD_FALLBACK_DATA_URI=1).
 */
function uploadToR2(string $tmpFilePath, string $folder, string $extension, string $mimeType)
{
    if (!is_file($tmpFilePath)) {
        error_log("R2 Upload Error: Temporary file does not exist or is not readable: {$tmpFilePath}");
        return false;
    }

    if (!isR2Configured() || !class_exists(S3Client::class)) {
        if (hive_config('UPLOAD_FALLBACK_DATA_URI', '') === '1' && strpos($mimeType, 'image/') === 0) {
            $raw = @file_get_contents($tmpFilePath);
            if ($raw !== false && strlen($raw) <= 512 * 1024) {
                return 'data:' . $mimeType . ';base64,' . base64_encode($raw);
            }
        }
        error_log('HIVE Storage Error: Cloudflare R2 credentials are not configured or Aws\\S3\\S3Client is missing.');
        return false;
    }

    $folder     = trim($folder, '/');
    $safeExt    = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($extension)) ?: 'jpg';
    $uniqueName = bin2hex(random_bytes(12)) . '.' . $safeExt;
    $objectKey  = ($folder !== '' ? $folder . '/' : '') . $uniqueName;

    try {
        $client = getR2Client();
        $client->putObject([
            'Bucket'      => trim((string) hive_config('R2_BUCKET_NAME', '')),
            'Key'         => $objectKey,
            'SourceFile'  => $tmpFilePath,
            'ContentType' => $mimeType,
        ]);

        return $objectKey;
    } catch (\Throwable $e) {
        error_log('R2 Upload Error: ' . formatR2Exception($e));
        return false;
    }
}

/**
 * Generates a temporary presigned URL for an R2 key, or returns external/data URLs directly.
 */
function getR2SignedUrl(?string $storedPath, string $expiresIn = '+15 minutes'): ?string
{
    if (empty($storedPath)) {
        return null;
    }

    // External URLs (Cloudinary/CDN) or inline data URIs pass straight through
    if (preg_match('#^(https?://|data:image/)#i', $storedPath)) {
        return $storedPath;
    }

    // Backward compatibility: legacy local uploads/ files when present on non-ephemeral local disk
    if (strpos($storedPath, 'uploads/') === 0 || is_file(__DIR__ . '/' . ltrim($storedPath, '/'))) {
        return $storedPath;
    }

    if (!isR2Configured() || !class_exists(S3Client::class)) {
        return null;
    }

    try {
        $client = getR2Client();
        $cmd = $client->getCommand('GetObject', [
            'Bucket' => trim((string) hive_config('R2_BUCKET_NAME', '')),
            'Key'    => $storedPath,
        ]);

        $request = $client->createPresignedRequest($cmd, $expiresIn);
        return (string) $request->getUri();
    } catch (\Throwable $e) {
        error_log('R2 Signed URL Error: ' . formatR2Exception($e));
        return null;
    }
}

/**
 * Deletes an object from Cloudflare R2 (skips external URLs or deletes legacy local files safely).
 */
function deleteFromR2(?string $storedPath): bool
{
    if (empty($storedPath) || preg_match('#^(https?://|data:image/)#i', $storedPath)) {
        return false;
    }

    if (strpos($storedPath, 'uploads/') === 0) {
        $localFullPath = __DIR__ . '/' . ltrim($storedPath, '/');
        return is_file($localFullPath) ? @unlink($localFullPath) : false;
    }

    if (!isR2Configured() || !class_exists(S3Client::class)) {
        return false;
    }

    try {
        $client = getR2Client();
        $client->deleteObject([
            'Bucket' => trim((string) hive_config('R2_BUCKET_NAME', '')),
            'Key'    => $storedPath,
        ]);

        return true;
    } catch (\Throwable $e) {
        error_log('R2 Delete Error: ' . formatR2Exception($e));
        return false;
    }
}