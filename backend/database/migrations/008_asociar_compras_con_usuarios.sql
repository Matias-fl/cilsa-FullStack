BEGIN;

-- Las compras anteriores quedan sin usuario: se hicieron antes de exigir sesión.
ALTER TABLE public.compras
    ADD COLUMN usuario_id integer REFERENCES public.usuarios (id);

CREATE INDEX compras_usuario_fecha_idx ON public.compras (usuario_id, fecha DESC, id DESC);

COMMIT;
