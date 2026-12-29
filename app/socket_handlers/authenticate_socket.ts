import { Secret } from '@adonisjs/core/helpers'
import type { Socket } from 'socket.io'
import Admin from '#models/admin'
import Customer from '#models/customer'
import Driver from '#models/driver'

export type SocketAccount =
  | { kind: 'customer'; id: number }
  | { kind: 'driver'; id: number }
  | { kind: 'admin'; id: number; role: string }

/** The customer app sends its token as a header; the driver app and dashboard as `auth.token`. */
export function readSocketToken(socket: Socket): string | null {
  const { token } = socket.handshake.auth
  if (typeof token === 'string' && token) return token
  const [scheme, value] = (socket.handshake.headers.authorization ?? '').split(' ')
  return scheme.toLowerCase() === 'bearer' && value ? value : null
}

/** Finds whose token this is. Null when it is unknown, expired or its account is gone. */
export async function findTokenOwner(token: string | null): Promise<SocketAccount | null> {
  if (!token) return null
  const secret = new Secret(token)

  const customerToken = await Customer.accessTokens.verify(secret)
  if (customerToken) {
    const customer = await Customer.find(customerToken.tokenableId)
    return customer && { kind: 'customer', id: customer.id }
  }
  const driverToken = await Driver.accessTokens.verify(secret)
  if (driverToken) {
    const driver = await Driver.find(driverToken.tokenableId)
    return driver && { kind: 'driver', id: driver.id }
  }
  const adminToken = await Admin.accessTokens.verify(secret)
  if (adminToken) {
    const admin = await Admin.find(adminToken.tokenableId)
    return admin && { kind: 'admin', id: admin.id, role: admin.role }
  }
  return null
}
