<?php
require __DIR__ . '/db.php';
$a = $_GET['action'] ?? 'me';

if ($a === 'me') {
  $u = me();
  out(['ok' => true, 'user' => $u ? ['username' => $u['username']] : null]);
}

$b = body();
start();

if ($a === 'logout') {
  $_SESSION = [];
  $p = session_get_cookie_params();
  setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
  session_destroy();
  out(['ok' => true]);
}

if ($a === 'register') {
  $u = trim((string)($b['username'] ?? ''));
  $e = strtolower(trim((string)($b['email'] ?? '')));
  $p = (string)($b['password'] ?? '');
  if (!preg_match('/^[\w.-]{3,30}$/', $u)) fail('Username: 3 a 30 caracteres (letras, números, . _ -).');
  if (!filter_var($e, FILTER_VALIDATE_EMAIL) || strlen($e) > 100) fail('Email inválido.');
  if (strlen($p) < 6 || strlen($p) > 200) fail('Password: mínimo 6 caracteres.');
  $db = pdo();
  $s = $db->prepare('SELECT username, email FROM `user` WHERE username = ? OR email = ?');
  $s->execute([$u, $e]);
  foreach ($s as $r) {
    if (strcasecmp($r['username'], $u) === 0) fail('Esse username já existe.', 409);
    fail('Esse email já está registado.', 409);
  }
  try {
    $db->prepare('INSERT INTO `user` (username, email, password_hash) VALUES (?, ?, ?)')
       ->execute([$u, $e, password_hash($p, PASSWORD_DEFAULT)]);
  } catch (PDOException $ex) { fail('Username ou email já existem.', 409); }
  session_regenerate_id(true);
  $_SESSION['uid'] = (int)$db->lastInsertId();
  $_SESSION['uname'] = $u;
  out(['ok' => true, 'user' => ['username' => $u]]);
}

if ($a === 'login') {
  $u = trim((string)($b['username'] ?? ''));
  $p = (string)($b['password'] ?? '');
  $s = pdo()->prepare('SELECT id_user, username, password_hash FROM `user` WHERE username = ?');
  $s->execute([$u]);
  $r = $s->fetch();
  if (!$r || !password_verify($p, $r['password_hash'])) fail('Credenciais inválidas.', 401);
  session_regenerate_id(true);
  $_SESSION['uid'] = (int)$r['id_user'];
  $_SESSION['uname'] = $r['username'];
  out(['ok' => true, 'user' => ['username' => $r['username']]]);
}

fail('Ação desconhecida.', 404);
