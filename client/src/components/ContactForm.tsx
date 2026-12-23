import { useState, type FormEvent } from "react";
import { useContent } from "../content";
import { gust } from "./Garden";
import styles from "./ContactForm.module.css";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

function check(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Add your name so I know who wrote.";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  if (values.message.trim().length < 10) errors.message = "Write at least 10 characters.";
  return errors;
}

export default function ContactForm() {
  const { profile } = useContent();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<Field | "website", string>;
    const found = check(values);
    setErrors(found);
    setProblem("");
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }

    setState("sending");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        setProblem(
          res.status === 429
            ? "You have sent several notes already. Try again in an hour."
            : "Your note was not sent. Try again, or use the email address above.",
        );
        setState("idle");
        return;
      }
      setState("sent");
      gust();
    } catch {
      setProblem("Your note was not sent. Check your connection and try again.");
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className={styles.sent} role="status">
        <h3>Your note is in</h3>
        <p>Thank you for writing. I will reply to the address you gave.</p>
        <button type="button" className="text-button" onClick={() => setState("idle")}>
          Write another note
        </button>
      </div>
    );
  }

  const field = (name: Field) => ({
    id: `note-${name}`,
    name,
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `note-${name}-error` : undefined,
  });
  const error = (name: Field) =>
    errors[name] && (
      <span id={`note-${name}-error`} className={styles.error}>
        {errors[name]}
      </span>
    );

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-label={`Write to ${profile.name}`}>
      <div className={styles.field}>
        <label htmlFor="note-name">Your name</label>
        <input {...field("name")} autoComplete="name" maxLength={100} />
        {error("name")}
      </div>
      <div className={styles.field}>
        <label htmlFor="note-email">Your email</label>
        <input {...field("email")} type="email" autoComplete="email" maxLength={200} />
        {error("email")}
      </div>
      <div className={styles.field}>
        <label htmlFor="note-message">Message</label>
        <textarea {...field("message")} rows={5} maxLength={4000} />
        {error("message")}
      </div>
      {/* Hidden from people. Bots that fill it in are ignored. */}
      <input name="website" className="visually-hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="button" aria-disabled={state === "sending"}>
        {state === "sending" ? "Sending note" : "Send note"}
      </button>
      <p role="alert" className={styles.error}>
        {problem}
      </p>
    </form>
  );
}
