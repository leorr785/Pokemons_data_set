DROP DATABASE IF EXISTS pokemon_db;
CREATE DATABASE pokemon_db CHARACTER SET utf8mb4;

USE pokemon_db;

-- 1. TABELAS DE CONSULTA

-- gerações de todos os pokémons do data set
CREATE TABLE generation (
    id_generation   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(20)  NOT NULL
);
-- cor dominante (1 por Pokémon)
CREATE TABLE color (
    id_color   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(20)  NOT NULL   
);

-- formato de todos os pokémons do dataset
CREATE TABLE shape (
    id_shape   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(30)  NOT NULL
);

-- habitat de todos os pokémons do dataset
CREATE TABLE habitat (
    id_habitat   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(30)  NOT NULL
);

-- quão rápido um pokémon atinge o nível máximo
CREATE TABLE growth_rate (
    id_growth_rate   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(30)  NOT NULL
);

-- todos os grupos de ovos
CREATE TABLE egg_group (
    id_egg_group INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(30)  NOT NULL
);

-- todas as habilidades dos pokémons do dataset
CREATE TABLE ability (
    id_ability   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(50)  NOT NULL
);

-- todas as tipagens de pokémon
CREATE TABLE type (
    id_type   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(20)  NOT NULL
);

-- todas as raridades de pokémon, normal, baby, mhytical, legendary
CREATE TABLE pokemon_category (
    id_category   INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    name VARCHAR(20)  NOT NULL
);

-- 2. TABELAS PRINCIPAIS

-- guarda as características que são comuns a todas as formas (alguns pokémons têm mais de 1 forma).
CREATE TABLE pokemon (
    id_pokemon        INT PRIMARY KEY  NOT NULL,   -- número da Pokédex
    name               VARCHAR(50)   NOT NULL,
    generation_id      INT NOT NULL,
    color_id           INT NOT NULL,
    shape_id           INT NOT NULL,
    habitat_id         INT NULL,       -- 830 Pokémon sem habitat no dataset
    growth_rate_id     INT NOT NULL,
    category_id        INT NOT NULL,
    genus              VARCHAR(50) NULL,
    flavor_text        TEXT NULL,
    capture_rate       SMALLINT NULL,
    base_happiness     SMALLINT NULL,
    evolution_chain_id INT NULL,
    -- atualiza automaticamente os registos relacionados quando a chave estrangeira é alterada e impede a eliminação de registos que tenham referências noutras tabelas
    FOREIGN KEY (generation_id) REFERENCES generation (id_generation) ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (color_id) REFERENCES color (id_color) ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (shape_id) REFERENCES shape (id_shape) ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (habitat_id) REFERENCES habitat (id_habitat) ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (growth_rate_id) REFERENCES growth_rate (id_growth_rate) ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES pokemon_category (id_category) ON UPDATE CASCADE ON DELETE RESTRICT
);


CREATE TABLE pokemon_form (
    id_form         INT PRIMARY KEY NOT NULL,      
    pokemon_id      INT NOT NULL,
    name            VARCHAR(50) NOT NULL,
    is_default      BOOLEAN NOT NULL,      -- se for true é a forma normal, se for false é outra forma 
    hp              SMALLINT NOT NULL,
    attack          SMALLINT NOT NULL,
    defense         SMALLINT NOT NULL,
    sp_attack       SMALLINT NOT NULL,
    sp_defense      SMALLINT NOT NULL,
    speed           SMALLINT NOT NULL,
    height_m        DECIMAL(7,2)  NOT NULL,
    weight_kg       DECIMAL(7,2)  NOT NULL,
    base_experience SMALLINT NULL,      -- 48 nulos no dataset
    sprite_url      VARCHAR(255)  NULL,          -- 60 nulos no dataset
    FOREIGN KEY (pokemon_id) REFERENCES pokemon (id_pokemon) ON UPDATE CASCADE ON DELETE CASCADE
);

-- utilizadores da aplicação
CREATE TABLE user (
    id_user       INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- equipas criadas no team builder, cada equipa pertence a um utilizador
CREATE TABLE team (
    id_team    INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    user_id    INT NOT NULL,
    name       VARCHAR(50) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, name),                
    FOREIGN KEY (user_id) REFERENCES user (id_user) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 3. TABELAS DE LIGAÇÃO

-- tipos de cada forma. slot 1 = type_1 (primário), slot 2 = type_2 (secundário).
CREATE TABLE pokemon_type (
    form_id INT NOT NULL,
    slot    TINYINT NOT NULL,
    type_id INT NOT NULL,
    PRIMARY KEY (form_id, slot),
    FOREIGN KEY (form_id) REFERENCES pokemon_form (id_form) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (type_id) REFERENCES type (id_type) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- habilidades de cada pokemon incluindo as formas, slot = posição da habilidade, um pokémon pode ter no máximo 3 habilidades incluindo a hidden_ability.
CREATE TABLE pokemon_ability (
    form_id    INT NOT NULL,
    ability_id INT NOT NULL,
    slot       TINYINT NOT NULL,
    is_hidden  BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (form_id, ability_id),
    FOREIGN KEY (form_id) REFERENCES pokemon_form (id_form) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (ability_id) REFERENCES ability (id_ability) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- grupos de ovo de cada Pokémon, máximo de 2 grupos por pokémon
CREATE TABLE pokemon_egg_group (
    pokemon_id   INT NOT NULL,
    egg_group_id INT NOT NULL,
    PRIMARY KEY (pokemon_id, egg_group_id),
    FOREIGN KEY (pokemon_id) REFERENCES pokemon (id_pokemon) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (egg_group_id) REFERENCES egg_group (id_egg_group) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- eficácia entre tipos
CREATE TABLE type_effectiveness (
    attacker_type_id INT NOT NULL,
    defender_type_id INT NOT NULL,
    multiplier DECIMAL(2,1) NOT NULL,
    PRIMARY KEY (attacker_type_id, defender_type_id),
    FOREIGN KEY (attacker_type_id) REFERENCES type (id_type) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (defender_type_id) REFERENCES type (id_type) ON UPDATE CASCADE ON DELETE CASCADE
);

-- pokémon de cada equipa, slot = posição na equipa, de 1 a 6
CREATE TABLE team_pokemon_form (
    team_id INT NOT NULL,
    slot    TINYINT NOT NULL,
    form_id INT NOT NULL,                 
    PRIMARY KEY (team_id, slot),
    CHECK (slot BETWEEN 1 AND 6),
    FOREIGN KEY (team_id) REFERENCES team (id_team) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (form_id) REFERENCES pokemon_form (id_form) ON UPDATE CASCADE ON DELETE RESTRICT
);