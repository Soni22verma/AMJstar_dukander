// Shared type for the decoded JWT payload attached to every socket
export interface AuthenticatedUser {
  id: string;
  role: string;
  phone: string;
}
