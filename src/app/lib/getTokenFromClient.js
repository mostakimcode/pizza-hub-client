import { authClient } from "./auth-client";

export const getTokenFromClient = async () => {
  try {
    const { data, error } = await authClient.token();
    // Public menu requests must work even when no one is signed in.
    if (error) return undefined;
    return data?.token;
  } catch {
    return undefined;
  }
};
