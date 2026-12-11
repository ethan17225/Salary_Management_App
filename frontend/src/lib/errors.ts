export class BackendUnavailableError extends Error {
  constructor(message = "ChequeMate can't reach its server. Try again.") {
    super(message);
    this.name = 'BackendUnavailableError';
  }
}

export class SessionExpiredError extends Error {
  constructor(message = 'Your session ended. Sign in again.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}
