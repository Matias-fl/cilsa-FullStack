BEGIN;

-- En una base existente, repetí antes el seed 006: falla si queda alguna publicación a $0.
ALTER TABLE public.productos
    ADD CONSTRAINT productos_precio_positivo CHECK (precio_centavos > 0);

-- Permite borrar carritos vencidos sin perder las compras que se hicieron con ellos.
ALTER TABLE public.compras
    DROP CONSTRAINT compras_carrito_id_fkey,
    ADD CONSTRAINT compras_carrito_id_fkey
        FOREIGN KEY (carrito_id) REFERENCES public.carritos (id) ON DELETE SET NULL;

CREATE INDEX carritos_expira_en_idx ON public.carritos (expira_en);

COMMIT;
