import { UserRole } from '../../constants/roles';

export interface ISendOtpPayload {
  phone: string;
}

export interface IVerifyOtpPayload {
  phone: string;
  otp: string;
}

export interface ISelectRolePayload {
  role: UserRole;
}

export interface IAuthResponse {
  token: string;
  user: any;
  isNewUser?: boolean;
}
