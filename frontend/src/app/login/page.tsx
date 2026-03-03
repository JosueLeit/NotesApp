"use client";

import Image from "next/image";
import { useState } from "react";
import { apiFetch, ensureCsrfCookie, ApiError } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import PasswordInput from "@/components/PasswordInput";

type Mode = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);

    if(password.length < 8) {
      showToast("Password must be at least 8 characters long", "error");
      setSubmitting(false);
      return;
    }

    try {
      await ensureCsrfCookie();
      const path = mode === "signup" ? "/auth/signup" : "/auth/login";
      await apiFetch(path, { method: "POST", body: JSON.stringify({ email, password }) });

      showToast("Login successful", "success");
      router.push("/");
    } catch (e) {
      const message =
        e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Something went wrong.";
      showToast(message || "Wrong password or email", "error");
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  const imageSrc = mode === "login" ? "/images/signin.png" : "/images/signup.png";

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl p-6">
        <div className="relative w-40 h-40 mx-auto">
          <Image src={imageSrc} alt={mode} fill className="object-none" priority />
        </div>

        <h1 className="font-inria font-bold text-[48px] text-[#88642A] text-center">
          {mode === "login" ? "Yay, You're Back!" : "Yay, New Friend!"}
        </h1>

        <label className="block text-sm font-semibold text-[#88642A] mt-4" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="w-full border border-[#957139] rounded-xl px-3 py-2 mb-3 placeholder:text-black focus:outline-none"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="block text-sm font-semibold text-[#88642A]" htmlFor="password">
          Password
        </label>
        <PasswordInput
          id="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="w-full border border-[#957139] rounded-xl px-3 py-2 placeholder:text-black"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="button"
          onClick={submit}
          disabled={submitting || !email || !password}
          className="w-full rounded-full border border-[#957139] text-[#957139] px-4 py-2 mt-4 text-sm font-bold hover:opacity-90 cursor-pointer hover:bg-[#957139] hover:text-[#FAF1E3] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="w-full mt-3 text-sm text-[#957139] underline hover:underline cursor-pointer"
        >
          {mode === "login" ? "Oops! I've never been here before" : "We're already friends!"}
        </button>
      </div>
    </div>
  );
}
