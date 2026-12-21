-- A exécuter dans Supabase > SQL Editor après le schéma principal.
-- Ajoute une colonne JSON pour stocker les détails de connexion de chaque serveur
-- (protocole, sni, transport, chemin, uuid, clés REALITY, etc.) que l'API chiffre par HWID.
alter table servers add column if not exists conn jsonb not null default '{}'::jsonb;

-- Exemple de remplissage d'un serveur VLESS + WebSocket + TLS :
-- update servers set conn = '{
--   "protocol":"vless","security":"tls","transport":"ws",
--   "sni":"mtnplay.com","host_hdr":"mtnplay.com","path":"/ws",
--   "fp":"chrome","uuid":"VOTRE-UUID-ICI"
-- }'::jsonb where name = 'LS-Server1';
