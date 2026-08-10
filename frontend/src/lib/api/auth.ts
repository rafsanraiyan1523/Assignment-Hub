import { apiRequest } from "@/lib/api/client";
import type { LoginRequestDto, LoginResponseDto, UserDto } from "@/lib/api/types";

export const authApi = {
  login: (request: LoginRequestDto) =>
    apiRequest<LoginResponseDto>("/api/auth/login", { method: "POST", body: request, anonymous: true }),

  me: () => apiRequest<UserDto>("/api/auth/me"),
};
