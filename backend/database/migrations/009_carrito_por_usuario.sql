BEGIN;

-- Los carritos anónimos (por cookie) ya no se pueden usar: se borran con sus ítems.
-- Las compras hechas con ellos se conservan (carrito_id queda en NULL por la migración 007).
DELETE FROM public.carritos;

ALTER TABLE public.carritos
    ADD COLUMN usuario_id integer NOT NULL UNIQUE REFERENCES public.usuarios (id) ON DELETE CASCADE,
    DROP COLUMN expira_en;

COMMIT;
