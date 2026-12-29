/** Why an account cannot be deleted yet, worded for the person asking. */
export default class AccountDeletionError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}
