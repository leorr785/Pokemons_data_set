#!/usr/bin/env python3
"""Lê database/insert-data.sql (sem precisar de MySQL) e gera data/pokedex.json.
Uso: python3 tools/build_data.py [geracoes]   ex.: python3 tools/build_data.py 1   (por omissão: 1)
Para todas as gerações: python3 tools/build_data.py all"""
import re, json, sys, os, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SQL = open(os.path.join(ROOT, 'database', 'insert-data.sql'), encoding='utf-8').read()

def parse_values(txt):
    """Devolve lista de tuplos a partir do texto depois de VALUES."""
    rows, i, n = [], 0, len(txt)
    while i < n:
        if txt[i] == '(':
            i += 1; row = []
            while True:
                while txt[i] in ' \n\t\r': i += 1
                c = txt[i]
                if c == "'":
                    i += 1; buf = []
                    while True:
                        ch = txt[i]
                        if ch == '\\': buf.append({'n': '\n', 't': '\t', '0': '\0'}.get(txt[i+1], txt[i+1])); i += 2
                        elif ch == "'":
                            if txt[i+1] == "'": buf.append("'"); i += 2
                            else: i += 1; break
                        else: buf.append(ch); i += 1
                    row.append(''.join(buf))
                else:
                    j = i
                    while txt[j] not in ',)': j += 1
                    tok = txt[i:j].strip(); i = j
                    u = tok.upper()
                    row.append(None if u == 'NULL' else True if u == 'TRUE' else False if u == 'FALSE'
                               else float(tok) if ('.' in tok) else int(tok))
                while txt[i] in ' \n\t\r': i += 1
                if txt[i] == ',': i += 1; continue
                if txt[i] == ')': i += 1; break
            rows.append(row)
        elif txt[i] == ';': break
        else: i += 1
    return rows

T = {}
for m in re.finditer(r'INSERT INTO (\w+)\s*\(([^)]*)\)\s*VALUES', SQL):
    cols = [c.strip() for c in m.group(2).split(',')]
    rows = parse_values(SQL[m.end():])
    T.setdefault(m.group(1), []).extend(dict(zip(cols, r)) for r in rows)

gens = None if (len(sys.argv) > 1 and sys.argv[1] == 'all') else [int(x) for x in (sys.argv[1:] or ['1'])]
look = lambda t, k: {r[k]: r['name'] for r in T[t]}
gen, col, shp, hab, gro, egg, abi, typ, cat = (look('generation','id_generation'), look('color','id_color'), look('shape','id_shape'),
    look('habitat','id_habitat'), look('growth_rate','id_growth_rate'), look('egg_group','id_egg_group'),
    look('ability','id_ability'), look('type','id_type'), look('pokemon_category','id_category'))

mons = [p for p in T['pokemon'] if gens is None or p['generation_id'] in gens]
mons.sort(key=lambda p: p['id_pokemon'])
ids = {p['id_pokemon'] for p in mons}
forms_by, types_by, abil_by, egg_by = {}, {}, {}, {}
for r in T['pokemon_type']: types_by.setdefault(r['form_id'], []).append((r['slot'], typ[r['type_id']]))
for r in T['pokemon_ability']: abil_by.setdefault(r['form_id'], []).append((r['slot'], abi[r['ability_id']], bool(r['is_hidden'])))
for r in T['pokemon_egg_group']: egg_by.setdefault(r['pokemon_id'], []).append(egg[r['egg_group_id']])
for f in T['pokemon_form']: forms_by.setdefault(f['pokemon_id'], []).append(f)

out = []
for p in mons:
    forms = []
    for f in sorted(forms_by.get(p['id_pokemon'], []), key=lambda f: (not f['is_default'], f['id_form'])):
        forms.append({'id': f['id_form'], 'name': f['name'], 'isDefault': bool(f['is_default']),
            'stats': {k: f[k] for k in ('hp','attack','defense','sp_attack','sp_defense','speed')},
            'height': f['height_m'], 'weight': f['weight_kg'], 'baseExp': f['base_experience'], 'sprite': f['sprite_url'],
            'types': [t for _, t in sorted(types_by.get(f['id_form'], []))],
            'abilities': [{'name': a, 'hidden': h} for _, a, h in sorted(abil_by.get(f['id_form'], []))]})
    out.append({'id': p['id_pokemon'], 'name': p['name'], 'generation': gen[p['generation_id']], 'color': col[p['color_id']],
        'shape': shp[p['shape_id']], 'habitat': hab.get(p['habitat_id']), 'growthRate': gro[p['growth_rate_id']],
        'category': cat[p['category_id']], 'genus': p['genus'], 'flavor': ' '.join((p['flavor_text'] or '').split()), 'captureRate': p['capture_rate'],
        'happiness': p['base_happiness'], 'chain': p['evolution_chain_id'], 'eggGroups': egg_by.get(p['id_pokemon'], []), 'forms': forms})

chart = {}
for r in T.get('type_effectiveness', []):
    chart.setdefault(typ[r['attacker_type_id']], {})[typ[r['defender_type_id']]] = r['multiplier']
data = {'generated': datetime.date.today().isoformat(), 'generations': gens, 'types': list(typ.values()), 'typeChart': chart, 'pokemon': out}
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'data', 'pokedex.json'), 'w', encoding='utf-8') as fh:
    json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
print(f'OK: {len(out)} pokémon, {sum(len(p["forms"]) for p in out)} formas, {sum(len(v) for v in chart.values())} regras de tipos')
