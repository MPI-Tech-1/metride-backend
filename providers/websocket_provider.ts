import type { ApplicationService } from '@adonisjs/core/types'
import WebsocketServer from '#infrastructure_providers/internals/websocket_server'
import { registerLiveConnections } from '#socket_handlers/register_live_connections'

export default class WebsocketProvider {
  constructor(protected app: ApplicationService) {}

  /**
   * Register bindings to the container
   */
  register() {}

  /**
   * The container bindings have booted
   */
  async boot() {}

  /**
   * The application has been booted
   */
  async start() {}

  /**
   * The process has been started
   */
  async ready() {
    if (this.app.getEnvironment() === 'web') {
      const adonisServer = await this.app.container.make('server')
      const httpServer = adonisServer.getNodeServer()

      if (!httpServer) {
        throw new Error('HTTP server not available')
      }

      WebsocketServer.boot(httpServer)
      registerLiveConnections(WebsocketServer.getInstanceOfServer())
    }
  }

  /**
   * Preparing to shutdown the app
   */
  async shutdown() {}
}
