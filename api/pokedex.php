<?php
/* Devolve a Pokédex a partir do MySQL, no mesmo formato do data/pokedex.json.
   ?gen=1  |  ?gen=1,2,3  |  ?gen=all   (por omissão: config 'generations', senão [1]) */
require __DIR__ . '/db.php';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') fail('Método inválido.', 405);
$db = pdo();

$g = $_GET['gen'] ?? null;
if ($g === null) { $gens = cfg()['generations'] ?? [1]; if ($gens === 'all') $gens = null; }
elseif ($g === 'all') $gens = null;
else $gens = array_filter(array_map('intval', explode(',', (string)$g)), fn($x) => $x >= 1 && $x <= 20);
if (is_array($gens)) { $gens = array_values(array_unique(array_map('intval', $gens))); if (!$gens) fail('Geração inválida.'); }
$in = $gens === null ? '' : ' WHERE p.generation_id IN (' . implode(',', $gens) . ')';
$and = $gens === null ? '' : ' AND p.generation_id IN (' . implode(',', $gens) . ')';

$types = $db->query('SELECT name FROM `type` ORDER BY id_type')->fetchAll(PDO::FETCH_COLUMN);
$chart = [];
foreach ($db->query('SELECT a.name AS a, d.name AS d, e.multiplier AS m FROM type_effectiveness e
    JOIN `type` a ON a.id_type = e.attacker_type_id JOIN `type` d ON d.id_type = e.defender_type_id') as $r) {
  $chart[$r['a']][$r['d']] = (float)$r['m'];
}

$ps = $db->query('SELECT p.id_pokemon, p.name, p.genus, p.flavor_text, p.capture_rate, p.base_happiness, p.evolution_chain_id,
    g.name AS gen, co.name AS color, sh.name AS shape, ha.name AS habitat, gr.name AS growth, ca.name AS category
  FROM pokemon p
  JOIN generation g ON g.id_generation = p.generation_id
  JOIN color co ON co.id_color = p.color_id
  JOIN shape sh ON sh.id_shape = p.shape_id
  LEFT JOIN habitat ha ON ha.id_habitat = p.habitat_id
  JOIN growth_rate gr ON gr.id_growth_rate = p.growth_rate_id
  JOIN pokemon_category ca ON ca.id_category = p.category_id' . $in . ' ORDER BY p.id_pokemon')->fetchAll();

$fs = $db->query('SELECT f.* FROM pokemon_form f JOIN pokemon p ON p.id_pokemon = f.pokemon_id' . $in .
  ' ORDER BY f.pokemon_id, f.is_default DESC, f.id_form')->fetchAll();

$ft = [];
foreach ($db->query('SELECT pt.form_id, t.name FROM pokemon_type pt
    JOIN `type` t ON t.id_type = pt.type_id
    JOIN pokemon_form f ON f.id_form = pt.form_id
    JOIN pokemon p ON p.id_pokemon = f.pokemon_id WHERE 1=1' . $and . ' ORDER BY pt.form_id, pt.slot') as $r) {
  $ft[(int)$r['form_id']][] = $r['name'];
}
$fa = [];
foreach ($db->query('SELECT pa.form_id, a.name, pa.is_hidden FROM pokemon_ability pa
    JOIN ability a ON a.id_ability = pa.ability_id
    JOIN pokemon_form f ON f.id_form = pa.form_id
    JOIN pokemon p ON p.id_pokemon = f.pokemon_id WHERE 1=1' . $and . ' ORDER BY pa.form_id, pa.slot') as $r) {
  $fa[(int)$r['form_id']][] = ['name' => $r['name'], 'hidden' => (bool)$r['is_hidden']];
}
$eg = [];
foreach ($db->query('SELECT pe.pokemon_id, e.name FROM pokemon_egg_group pe
    JOIN egg_group e ON e.id_egg_group = pe.egg_group_id
    JOIN pokemon p ON p.id_pokemon = pe.pokemon_id WHERE 1=1' . $and . ' ORDER BY pe.pokemon_id, pe.egg_group_id') as $r) {
  $eg[(int)$r['pokemon_id']][] = $r['name'];
}

$ni = fn($v) => $v === null ? null : (int)$v;
$forms = [];
foreach ($fs as $f) {
  $fid = (int)$f['id_form'];
  $forms[(int)$f['pokemon_id']][] = [
    'id' => $fid, 'name' => $f['name'], 'isDefault' => (bool)$f['is_default'],
    'stats' => ['hp' => (int)$f['hp'], 'attack' => (int)$f['attack'], 'defense' => (int)$f['defense'],
                'sp_attack' => (int)$f['sp_attack'], 'sp_defense' => (int)$f['sp_defense'], 'speed' => (int)$f['speed']],
    'height' => (float)$f['height_m'], 'weight' => (float)$f['weight_kg'],
    'baseExp' => $ni($f['base_experience']), 'sprite' => $f['sprite_url'],
    'types' => $ft[$fid] ?? [], 'abilities' => $fa[$fid] ?? [],
  ];
}

$list = [];
foreach ($ps as $p) {
  $id = (int)$p['id_pokemon'];
  $list[] = [
    'id' => $id, 'name' => $p['name'], 'generation' => $p['gen'], 'color' => $p['color'], 'shape' => $p['shape'],
    'habitat' => $p['habitat'], 'growthRate' => $p['growth'], 'category' => $p['category'], 'genus' => $p['genus'],
    'flavor' => trim(preg_replace('/\s+/u', ' ', (string)$p['flavor_text'])),
    'captureRate' => $ni($p['capture_rate']), 'happiness' => $ni($p['base_happiness']), 'chain' => $ni($p['evolution_chain_id']),
    'eggGroups' => $eg[$id] ?? [], 'forms' => $forms[$id] ?? [],
  ];
}

header('Cache-Control: public, max-age=300');
out(['ok' => true, 'source' => 'mysql', 'generated' => date('Y-m-d'), 'generations' => $gens,
     'types' => $types, 'typeChart' => (object)$chart, 'pokemon' => $list]);
