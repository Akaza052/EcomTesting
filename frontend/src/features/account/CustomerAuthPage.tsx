import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { routes } from "@/app/config/routes";

interface CustomerAuthPageProps {
  mode: "login" | "register";
}

export function CustomerAuthPage({ mode }: CustomerAuthPageProps) {
  const [notice, setNotice] = useState("");
  const isRegister = mode === "register";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "Customer authentication is not connected yet. Your information was not sent or saved.",
    );
  }

  return (
    <main className="customer-auth-page">
      <section aria-labelledby="customer-auth-title" className="customer-auth-card">
        <p className="eyebrow">Everyday account</p>
        <h1 id="customer-auth-title">
          {isRegister ? "Create your account" : "Customer sign in"}
        </h1>
        <p className="customer-auth-card__description">
          {isRegister
            ? "Create an account to keep your shopping details together."
            : "Sign in to access your customer account."}
        </p>

        <form className="customer-auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Full name
              <input
                autoComplete="name"
                name="name"
                placeholder="Your name"
                required
              />
            </label>
          )}
          <label>
            Email address
            <input
              autoComplete="email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={8}
              name="password"
              placeholder="At least 8 characters"
              required
              type="password"
            />
          </label>
          <button type="submit">
            {isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <p aria-live="polite" className="customer-auth-notice" role="status">
          {notice ||
            "Authentication is not configured yet. This form will not send or save your information."}
        </p>

        <p className="customer-auth-card__switch">
          {isRegister ? "Already have an account?" : "New to Everyday?"}{" "}
          <Link to={isRegister ? routes.login : routes.register}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
