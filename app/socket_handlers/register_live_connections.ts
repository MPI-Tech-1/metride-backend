import type { Server } from 'socket.io'
import logApplicationError from '#common/helper_functions/log_application_error'
import {
  findTokenOwner,
  readSocketToken,
  type SocketAccount,
} from '#socket_handlers/authenticate_socket'
import {
  ADMIN_ROOM,
  customerRoom,
  shareDriverLocation,
} from '#socket_handlers/share_driver_location'

const RECHECK_INTERVAL_IN_MS = 5 * 60 * 1000

/** The same roles the dashboard lets into its live tracking page. */
const TRACKING_ROLES = ['admin', 'operations']

/**
 * Lets in signed-in people only. What someone sees follows from who they are, never from what
 * they ask for: customers get their own rides, and staff who may track get every ride.
 */
export function registerLiveConnections(io: Server, recheckInterval = RECHECK_INTERVAL_IN_MS) {
  io.use(async (socket, next) => {
    try {
      const account = await findTokenOwner(readSocketToken(socket))
      if (!account) return next(new Error('unauthorized'))
      socket.data.account = account
      return next()
    } catch (error) {
      await logApplicationError(error)
      return next(new Error('unavailable'))
    }
  })

  io.on('connection', (socket) => {
    const account = socket.data.account as SocketAccount

    if (account.kind === 'customer') socket.join(customerRoom(account.id))
    if (account.kind === 'admin' && TRACKING_ROLES.includes(account.role)) socket.join(ADMIN_ROOM)
    if (account.kind === 'driver') {
      socket.on('driver:location', (data) => shareDriverLocation(io, account.id, data))
    }

    // A connection can outlive its token, or the account itself.
    const recheck = setInterval(async () => {
      try {
        if (!(await findTokenOwner(readSocketToken(socket)))) socket.disconnect(true)
      } catch (error) {
        // The database may be briefly away; try again at the next check.
        console.error('Live connection recheck =>', error)
      }
    }, recheckInterval)
    recheck.unref()
    socket.on('disconnect', () => clearInterval(recheck))
  })
}
