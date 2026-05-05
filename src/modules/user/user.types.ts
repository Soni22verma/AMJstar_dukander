export interface IUserUpdatePayload {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export interface IEmailVerificationResponse {
  message: string;
}
