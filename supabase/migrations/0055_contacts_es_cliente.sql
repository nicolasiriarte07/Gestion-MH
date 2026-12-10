-- Separa "en qué etapa de la negociación está" (etapa) de "ya es
-- cliente" (es_cliente): hasta ahora un contacto dejaba de contar como
-- cliente apenas volvía a "contactado"/"cotizado" para una nueva venta,
-- perdiendo su lugar en la pestaña Clientes. es_cliente se prende solo
-- (nunca se apaga automáticamente) la primera vez que el contacto pasa
-- a etapa "cliente".
alter table equipamientos_contacts
  add column if not exists es_cliente boolean not null default false;

update equipamientos_contacts
set es_cliente = true
where etapa = 'cliente' and not es_cliente;
