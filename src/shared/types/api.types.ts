export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

/** The codes of zopone_be (error-codes.constants.ts); the last ones are new and listed in CONVENTIONS.md. */
export type ApiErrorCode =
  | 'VALIDATION_FAILED'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_INACTIVE'
  | 'AUTH_INVALID'
  | 'TOKEN_EXPIRED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'OTP_INVALID'
  | 'OTP_EXPIRED'
  | 'LINK_EXPIRED'
  | 'ALREADY_EXISTS'
  | 'INTERNAL_ERROR'
  | 'INVALID_STATE'
  | 'TENANT_SUSPENDED'
  | 'INVITE_USED'
  | 'LINK_REAUTH_REQUIRED'
  | 'RATE_LIMITED'
  /** The member was disabled or got another role: every request is refused until a new login. */
  | 'SESSION_ENDED';

export interface ApiError {
  success: false;
  /**
   * `message` is fixed for each code. `details` is a sentence about this case, or for VALIDATION_FAILED the
   * messages of each field.
   */
  error: { code: ApiErrorCode; message: string; details?: unknown };
}

/** The error every RTK Query hook returns. */
/** Extra options of an endpoint: `byLocation` adds the chosen location as ?locationId. */
export interface EndpointOptions {
  byLocation?: boolean;
}

export interface ApiRequestError {
  status: number | string;
  code: string;
  message: string;
}

/** Result of an action that sends an email. The action itself worked, even when the email failed. */
export interface EmailResult {
  email_sent: boolean;
}
