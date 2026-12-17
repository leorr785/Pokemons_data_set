# PC Wiki

Wiki de Pokémon em HTML/CSS/JS puro. A **Pokédex é um PC de armazenamento** (box 6×5, por ordem de número) e cada Pokémon tem uma página de detalhes estilo wiki. Site 100% estático: funciona em GitHub Pages, Netlify, Vercel ou qualquer alojamento.

## Testar localmente
```bash
python3 -m http.server 8000     # na pasta do projeto
# abrir http://localhost:8000
```
(Abrir o `index.html` com duplo clique não funciona: o browser bloqueia o `fetch` do JSON em `file://`.)

Checklist: Home → clicar no PC → box com 151 Pokémon (6 boxes) → setas / clique mostram stats no ecrã do PC →
pesquisa (ex.: `fire`, `25`, `char`) e ✕ para limpar → Enter / "Details" abre a página do Pokémon →
"+ Team" sem login leva ao Login → registar → voltar e adicionar → aparece na Party.

## Base de dados → site
O site lê `data/pokedex.json`, gerado a partir do script SQL (não precisa de MySQL a correr):
```bash
python3 tools/build_data.py 1      # só geração 1 (por omissão)
python3 tools/build_data.py 1 2 3  # várias gerações
python3 tools/build_data.py all    # todas
```
Fazer commit do `data/pokedex.json` atualizado depois de correr.

`database/schema.sql` = o teu `PokemonsScript.sql` (corrigido: tinha `CREATE DATABASE` seguido de `DROP DATABASE`, o que impedia o `USE`).
`database/insert-data.sql` = o teu script de inserção. Para MySQL: `mysql < schema.sql` e depois `mysql < insert-data.sql`.

## Estrutura
```
index.html  pokedex.html  pokemon.html  login.html
api/   db · auth · team (PHP + MySQL)
css/   base · room · box · wiki · responsive
js/    audio · utils · store (DB, Auth, Team) · common · ui · controls · home · details · login
data/  pokedex.json (gerado)
database/  schema.sql · insert-data.sql · hostinger-1-schema.sql · hostinger-2-insert-data.sql
tools/ build_data.py
```

## Pokédex a partir do MySQL
Com o backend ativo, o site lê `api/pokedex.php` (mesmo formato do JSON) e só usa `data/pokedex.json` se a API falhar. A Home mostra a fonte ("MySQL (ao vivo)" ou "data/pokedex.json").
Gerações: `?gen=1`, `?gen=1,2,3` ou `?gen=all`; por omissão usa `'generations' => [1]` do `pc-wiki-config.php` (ou `'all'`). Para a box mostrar mais gerações, define `'generations' => 'all'` nesse ficheiro.
Teste: abrir `https://O-TEU-DOMINIO/api/pokedex.php` deve devolver JSON com `"source":"mysql"`.

## Publicar na Hostinger (GitHub Actions + FTP, com PHP + MySQL)
1. **Base de dados:** hPanel → Databases → MySQL Databases: cria uma base de dados + utilizador (anota nome, utilizador e password).
2. **Importar:** phpMyAdmin dessa base de dados → Import → `database/hostinger-1-schema.sql` e depois `database/hostinger-2-insert-data.sql` (a partir do teu PC; estas pastas não são enviadas para o servidor).
3. **Credenciais (fora do Git):** no File Manager cria `api/config.php` (copia `api/config.example.php` e preenche). Fica protegido pelo `api/.htaccess` e o deploy não o apaga. (Alternativa: `pc-wiki-config.php` uma pasta acima de `public_html`, se o File Manager o permitir.)
4. **Deploy:** GitHub → Settings → Secrets and variables → Actions → cria `FTP_SERVER`, `FTP_USERNAME` e `FTP_PASSWORD` (hPanel → Files → FTP Accounts). Cada push para `main` corre `.github/workflows/deploy.yml`.
   Confirma em FTP Accounts qual é a pasta da conta FTP: se já for `public_html`, deixa `server-dir: ./`; se for a pasta do domínio, usa `server-dir: public_html/`.
5. **Verificar:** `https://O-TEU-DOMINIO/api/auth.php?action=me` → `{"ok":true,"user":null}` e `https://O-TEU-DOMINIO/api/pokedex.php` → JSON com `"source":"mysql"`.
   Se responder `config` ou `db`, revê o passo 3. Sem backend, o site cai em modo demo (localStorage) e usa o `data/pokedex.json`.

O site tem de ficar na raiz do domínio (o `index.html` em `public_html/`).

## Notas
- Com backend PHP, as contas (password com `password_hash`) e a equipa ficam nas tabelas `user`, `team` e `team_pokemon_form`. Sem backend (GitHub Pages, `python3 -m http.server`), o login funciona em **modo demo** com `localStorage`. A lógica está em `js/store.js` e `api/`.
- Os sprites vêm do URL `sprite_url` da BD (raw.githubusercontent.com).
- Publicar no GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
