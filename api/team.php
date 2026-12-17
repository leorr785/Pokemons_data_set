<?php
require __DIR__ . '/db.php';
$u = me();
if (!$u) fail('Faz login primeiro.', 401, 'login');
$db = pdo();

/* Cada utilizador tem uma equipa ("My Team"), criada quando é preciso. slot na BD: 1..6; no site: 0..5 */
function team_id(PDO $db, int $uid): int {
  $s = $db->prepare('SELECT id_team FROM team WHERE user_id = ? ORDER BY id_team LIMIT 1');
  $s->execute([$uid]);
  $r = $s->fetch();
  if ($r) return (int)$r['id_team'];
  $db->prepare('INSERT INTO team (user_id, name) VALUES (?, ?)')->execute([$uid, 'My Team']);
  return (int)$db->lastInsertId();
}
function slots(PDO $db, int $tid): array {
  $t = array_fill(0, 6, null);
  $s = $db->prepare('SELECT slot, form_id FROM team_pokemon_form WHERE team_id = ?');
  $s->execute([$tid]);
  foreach ($s as $r) $t[(int)$r['slot'] - 1] = (int)$r['form_id'];
  return $t;
}

$a = $_GET['action'] ?? 'get';
$tid = team_id($db, $u['id']);

if ($a === 'get') out(['ok' => true, 'team' => slots($db, $tid)]);

$b = body();

if ($a === 'add') {
  $fid = (int)($b['form_id'] ?? 0);
  $s = $db->prepare('SELECT 1 FROM pokemon_form WHERE id_form = ?');
  $s->execute([$fid]);
  if (!$s->fetch()) fail('Forma inexistente.', 404, 'form');
  $t = slots($db, $tid);
  if (in_array($fid, $t, true)) fail('Já está na equipa.', 409, 'dup');
  $free = array_search(null, $t, true);
  if ($free === false) fail('Equipa cheia (6).', 409, 'full');
  try {
    $db->prepare('INSERT INTO team_pokemon_form (team_id, slot, form_id) VALUES (?, ?, ?)')->execute([$tid, $free + 1, $fid]);
  } catch (PDOException $ex) { fail('Tenta outra vez.', 409, 'busy'); }
  out(['ok' => true, 'team' => slots($db, $tid)]);
}

if ($a === 'remove') {
  $slot = (int)($b['slot'] ?? -1);
  if ($slot < 0 || $slot > 5) fail('Slot inválido.');
  $db->prepare('DELETE FROM team_pokemon_form WHERE team_id = ? AND slot = ?')->execute([$tid, $slot + 1]);
  out(['ok' => true, 'team' => slots($db, $tid)]);
}

fail('Ação desconhecida.', 404);
