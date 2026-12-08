// Exige "Authorization: Bearer <jwt>" válido y deja el ID del usuario en req.usuarioId.
export function autenticar(tokens) {
  return (req, _res, next) => {
    const token = req.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1]
    req.usuarioId = tokens.verificarToken(token)
    next()
  }
}
