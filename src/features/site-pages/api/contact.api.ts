import { postPublic } from "@/features/auth/api/auth.api";

export function submitContactMessage(input: {
  fullName: string;
  email: string;
  phoneNumber?: string;
  message: string;
}) {
  return postPublic<unknown>("/contact", input);
}
