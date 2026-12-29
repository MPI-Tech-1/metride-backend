/** A rule was broken in a way the caller should be told about. */
export default class DeliveryError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message)
  }

  static notFound(message = 'Delivery not found.') {
    return new DeliveryError(404, message)
  }

  static badRequest(message: string, details?: Record<string, unknown>) {
    return new DeliveryError(400, message, details)
  }

  static conflict(message: string, details?: Record<string, unknown>) {
    return new DeliveryError(409, message, details)
  }
}
