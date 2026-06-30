-- ═══════════════════════════════════════════════════════════════
--  PropTech – Dados iniciais (H2 em memória)
--
--  Este arquivo insere apenas os condomínios.
--  Usuários, chamados e ordens de serviço são criados pelo
--  DataInitializer.java com BCrypt correto na inicialização.
-- ═══════════════════════════════════════════════════════════════

INSERT INTO condominios (nome, cnpj, endereco, status) VALUES
    ('Condominio Jardim das Flores', '12.345.678/0001-99', 'Rua das Flores, 100 - Sao Paulo, SP',  'ATIVO'),
    ('Residencial Bela Vista',       '98.765.432/0001-11', 'Av. Paulista, 500 - Sao Paulo, SP',     'ATIVO'),
    ('Edificio Solar do Norte',      '55.444.333/0001-22', 'Rua do Norte, 200 - Campinas, SP',      'INATIVO');
