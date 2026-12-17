export interface UserProfile {
  sub?: string;
  id?: string | number;
  name?: string;
  login?: string;
  email?: string;
  authProvider?: "github" | "jwt";
  picture?: string;
  avatar_url?: string;
  [key: string]: unknown;
}

export interface ProfileResponse {
  user: UserProfile;
}