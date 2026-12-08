import jwt from 'jsonwebtoken'
import { TokenInvalidoError } from '../errors.js'

const emisor = 'cilsa-api'

export class TokenService {
  private readonly secreto: string

  constructor(secreto: string | undefined) {
    if (!secreto || Buffer.byteLength(secreto) < 32) {
      throw new Error('Configurá JWT_SECRET con un valor de al menos 32 bytes.')
    }
    this.secreto = secreto
  }

  generarToken(usuarioId: number): string {
    return jwt.sign({}, this.secreto, {
      algorithm: 'HS256',
      subject: String(usuarioId),
      issuer: emisor,
      expiresIn: '1h',
    })
  }

  /** Devuelve el ID del usuario si el token es válido y está vigente. */
  verificarToken(token: string | undefined): number {
    if (!token) throw new TokenInvalidoError()
    try {
      // algorithms fijo: impide aceptar tokens sin firma ("none") o con otro algoritmo.
      const { sub } = jwt.verify(token, this.secreto, { algorithms: ['HS256'], issuer: emisor }) as jwt.JwtPayload
      const usuarioId = Number(sub)
      if (Number.isSafeInteger(usuarioId) && usuarioId > 0) return usuarioId
    } catch {
      // Firma inválida, vencido o mal formado: todos se responden igual.
    }
    throw new TokenInvalidoError()
  }
}
