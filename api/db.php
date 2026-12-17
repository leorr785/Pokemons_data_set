<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(array $d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400, string $c = ''): void { out(['ok' => false, 'error' => $msg, 'code' => $c], $code); }

/* Credenciais: fora da pasta pública (../pc-wiki-config.php acima de public_html) ou, em alternativa, api/config.php */
function cfg(): array {
  foreach ([dirname(__DIR__, 2) . '/pc-wiki-config.php', __DIR__ . '/config.php'] as $f) {
    if (is_file($f)) { $c = require $f; if (is_array($c)) return $c; }
  }
  fail('Servidor não configurado (falta pc-wiki-config.php).', 500, 'config');
}
function pdo(): PDO {
  static $p = null;
  if ($p) return $p;
  $c = cfg();
  try {
    $p = new PDO('mysql:host=' . $c['host'] . ';dbname=' . $c['name'] . ';charset=utf8mb4', $c['user'], $c['pass'], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES => false,
    ]);
  } catch (Throwable $e) { fail('Falha na ligação à base de dados.', 500, 'db'); }
  return $p;
}
function start(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
  session_name('pcwiki');
  session_start();
}
/* Os POST têm de ser JSON (um formulário de outro site não consegue enviar isto: protege contra CSRF, juntamente com SameSite=Lax) */
function body(): array {
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Método inválido.', 405);
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('Pedido inválido.', 415);
  $j = json_decode(file_get_contents('php://input') ?: '', true);
  return is_array($j) ? $j : [];
}
function me(): ?array {
  start();
  if (empty($_SESSION['uid'])) return null;
  return ['id' => (int)$_SESSION['uid'], 'username' => (string)$_SESSION['uname']];
}
