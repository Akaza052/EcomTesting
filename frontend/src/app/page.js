"use client";
import Form from "../components/Form";
import { api, useApi } from "../lib/api";

export default function Home() {
  const { data, error } = useApi("/health");
  return (
    <section>
      <h2>Sign in</h2>
      <p className={error ? "error" : ""}>{error || data?.message || "Checking the API…"}</p>
      <Form label="Sign in" fields={[["email", "Email", "email"], ["password", "Password", "password"], ["rememberMe", "Keep me signed in", "checkbox"]]} initial={{}}
        submit={async (b) => localStorage.setItem("token", (await api("/auth/login", "POST", b)).token)} />
    </section>
  );
}
