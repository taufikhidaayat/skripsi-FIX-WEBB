"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLogin } from "@/satelite/services/authService";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import Cookies from 'js-cookie';
import Image from "next/image";
import { jwtDecode } from "jwt-decode";
import { DecodedToken } from "@/types/decodedToken";
import { useTranslations } from "next-intl";

export default function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const t = useTranslations("pages.login");

  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error(t("fillFields"));
      return;
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          const token = data.data.token;

          // Decode token to check role
          const decoded = jwtDecode<DecodedToken>(token);
          if (decoded.role !== "ADMIN") {
            toast.error(t("accessDenied"));
            return;
          }

          toast.success(t("loginSuccess"));
          Cookies.set('cms_token', token, { expires: 1, secure: true, sameSite: 'Strict' })
          router.push("/");
        },
        onError: (err: unknown) => {
          if (err instanceof AxiosError && err.response) {
            toast.error(err.response?.data?.message || t("loginError"));
          } else if (err instanceof Error) {
            toast.error(err.message || t("unexpectedError"));
          }
        },
      }
    );
  };

  return (
    // -m-4 cancels the global <main> padding so the login is truly full-bleed
    <div className="-m-4 flex min-h-screen bg-white">

      {/* ============ LEFT — Login Form ============ */}
      <div className="relative flex w-full flex-col overflow-hidden bg-gray-50 px-6 py-8 sm:px-10 lg:w-1/2 lg:px-16">
        {/* Subtle decorative blobs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-10 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative z-10 m-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-slate-300/40 ring-1 ring-slate-100 sm:p-10">
          {/* Brand */}
          <div className="flex flex-col items-center">
            <Image
              src="/images/icon_texttoko.png"
              alt="Toko Langgananku"
              width={210}
              height={21}
              className="h-[22px] w-auto object-contain"
              priority
            />
            <p className="mt-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-emerald-600">
              Content Management System
            </p>
          </div>

          {/* Header */}
          <div className="mt-9 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {t("loginTitle")}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {t("loginSubtitle")}
            </p>
          </div>

          {/* Form */}
          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                {t("email")}
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-emerald-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder={t("emailPlaceholder")}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-emerald-700 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 cms-auth-input"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                {t("password")}
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-emerald-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder={t("passwordPlaceholder")}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm text-emerald-700 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10 cms-auth-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-emerald-600"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition focus:outline-none focus:ring-4 focus:ring-emerald-500/30
            ${loginMutation.isPending
                  ? "cursor-not-allowed bg-emerald-600 opacity-70"
                  : "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 active:scale-[0.99]"}
          `}
            >
              {loginMutation.isPending ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
                  </svg>
                  {t("loggingIn")}
                </>
              ) : (
                t("loginButton")
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="absolute bottom-6 left-6 z-10 text-left text-[11px] text-slate-400 sm:left-10 lg:left-16">
          © {new Date().getFullYear()} Content Management System Toko Langgananku
        </div>
      </div>

      {/* ============ RIGHT — Full illustration + headline ============ */}
      <div className="hidden p-3 lg:block lg:w-1/2">
        <div className="relative h-full w-full overflow-hidden rounded-3xl bg-emerald-800">
          {/* Full illustration */}
          <Image
            src="/images/login-cms.png"
            alt={t("title")}
            fill
            sizes="50vw"
            priority
            className="object-cover object-center"
          />

          {/* Scrim for text readability (top + bottom) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-900/10 to-emerald-950/60" />

          {/* Logo (top-right, white) */}
          <Image
            src="/images/logotoko.png"
            alt="Logo"
            width={72}
            height={72}
            priority
            className="absolute right-12 top-8 z-20 h-16 w-16 object-contain brightness-0 invert drop-shadow"
          />

          {/* Headline (top) */}
          <div className="absolute inset-x-0 top-0 z-10 p-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" />
              Control Center
            </span>
            <h2 className="mt-4 max-w-md text-3xl font-bold leading-snug tracking-tight text-white drop-shadow-md">
              {t("title")}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white drop-shadow">
              {t("subtitle")}
            </p>
          </div>

          {/* Floating analytics widget (bottom-right) */}
          <div className="animate-floatY absolute bottom-6 right-6 z-10 w-64 rounded-2xl bg-white/95 p-4 text-slate-700 shadow-2xl ring-1 ring-white/40 backdrop-blur">
            {/* Header row */}
            <div className="flex items-center justify-between">
              <div>
                <div className="h-1.5 w-14 rounded-full bg-slate-200" />
                <p className="mt-1.5 text-lg font-bold text-slate-800">87%</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                +12%
              </span>
            </div>

            {/* Donut + legend */}
            <div className="mt-3 flex items-center gap-3">
              <Image
                src="/images/round-analitict.png"
                alt="Analytics"
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
              <div className="flex-1 space-y-1.5">
                {[
                  { c: "bg-blue-600", w: "w-16" },
                  { c: "bg-amber-500", w: "w-10" },
                  { c: "bg-cyan-400", w: "w-12" },
                ].map((r, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${r.c}`} />
                    <span className={`h-1.5 ${r.w} rounded-full bg-slate-200`} />
                  </div>
                ))}
              </div>
            </div>

            {/* Mini bar chart */}
            <div className="mt-3 flex h-10 items-end gap-1">
              {[40, 65, 35, 80, 55, 70, 48, 90].map((h, i) => (
                <div
                  key={i}
                  className="animate-barwave flex-1 rounded-t bg-gradient-to-t from-emerald-500 to-emerald-300"
                  style={{ height: `${h}%`, animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
