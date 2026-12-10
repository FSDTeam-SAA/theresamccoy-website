import { postPublic } from "@/features/auth/api/auth.api";
import { recaptchaHeaders } from "@/lib/recaptcha";

export async function submitContactMessage(input: {
  fullName: string;
  email: string;
  phoneNumber?: string;
  message: string;
}) {
  return postPublic<unknown>(
    "/contact",
    input,
    await recaptchaHeaders("contact"),
  );
}
