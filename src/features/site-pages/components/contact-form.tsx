"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import styles from "../site-pages.module.css";
import { errorMessage } from "@/features/auth/api/auth.api";
import { submitContactMessage } from "../api/contact.api";

export const CONTACT_EMAIL = "bookkeeper11@gmail.com";

const schema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(80),
  lastName: z.string().trim().min(1, "Enter your last name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s().-]*$/, "Enter a valid phone number"),
  message: z.string().trim().min(1, "Tell us how we can help").max(2000),
});

type ContactValues = z.infer<typeof schema>;

const fields = [
  { name: "firstName", label: "First Name", autoComplete: "given-name" },
  { name: "lastName", label: "Last Name", autoComplete: "family-name" },
  { name: "email", label: "Email", autoComplete: "email", type: "email" },
  { name: "phone", label: "Phone Number", autoComplete: "tel", type: "tel" },
] as const;

export function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactValues) => {
    setStatus(null);
    try {
      await submitContactMessage({
        fullName: `${values.firstName} ${values.lastName}`.trim(),
        email: values.email,
        phoneNumber: values.phone || undefined,
        message: values.message,
      });
      reset();
      setStatus({
        ok: true,
        text: "Thanks! Your message has been sent. We'll get back to you soon.",
      });
    } catch (error) {
      setStatus({ ok: false, text: errorMessage(error) });
    }
  };

  return (
    <form
      className={styles.contactForm}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={isSubmitting}
      aria-labelledby="contact-form-heading"
    >
      <h2 id="contact-form-heading">Your Information</h2>
      <div className={styles.contactFields}>
        {fields.map(({ name, label, ...rest }) => (
          <div key={name} className={styles.contactField}>
            <label htmlFor={`contact-${name}`} className={styles.srOnly}>
              {label}
            </label>
            <Input
              id={`contact-${name}`}
              placeholder={label}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={
                errors[name] ? `contact-${name}-error` : undefined
              }
              className={styles.contactInput}
              {...rest}
              {...register(name)}
            />
            {errors[name] && (
              <p id={`contact-${name}-error`} className={styles.contactError}>
                {errors[name]?.message}
              </p>
            )}
          </div>
        ))}
        <div className={`${styles.contactField} ${styles.contactWide}`}>
          <label htmlFor="contact-message" className={styles.srOnly}>
            Any Message
          </label>
          <Textarea
            id="contact-message"
            placeholder="Any Message"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "contact-message-error" : undefined
            }
            className={`${styles.contactInput} ${styles.contactTextarea}`}
            {...register("message")}
          />
          {errors.message && (
            <p id="contact-message-error" className={styles.contactError}>
              {errors.message.message}
            </p>
          )}
        </div>
      </div>
      <button
        type="submit"
        className={styles.contactSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending…" : "Submit"}
      </button>
      <p
        className={styles.contactStatus}
        role={status && !status.ok ? "alert" : "status"}
      >
        {status?.text ?? ""}
      </p>
    </form>
  );
}
