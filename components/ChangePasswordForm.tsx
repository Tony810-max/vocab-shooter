// Form đổi mật khẩu trên trang Hồ sơ (người dùng đã đăng nhập).
// Cũng là đích đến của flow "Quên mật khẩu": link trong email đưa về
// /auth/callback?next=/ho-so, sau khi đổi code lấy session thì user đã
// đăng nhập và đổi mật khẩu mới tại đây.
"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordForm() {
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setDone(false);
    if (password.length < 6) {
      setError(t("newPasswordMin6"));
      return;
    }
    if (password !== confirm) {
      setError(t("passwordMismatch"));
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) {
        setError(
          updateError.message.includes("same as the old")
            ? t("sameAsOld")
            : t("changePasswordFailed"),
        );
        return;
      }
      setDone(true);
      setPassword("");
      setConfirm("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card" style={{ maxWidth: 480 }}>
      <h2>{t("changePasswordTitle")}</h2>
      <form onSubmit={onSubmit} noValidate>
        <label className="auth-field">
          {t("newPassword")}
          <span className="auth-pass-wrap">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("passwordPh")}
              autoComplete="new-password"
              required
              minLength={6}
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            >
              {showPassword ? t("hidePassword") : t("showPassword")}
            </button>
          </span>
        </label>
        <label className="auth-field">
          {t("confirmPassword")}
          <input
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </label>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        {done && (
          <p className="auth-success-note" role="status">
            {t("passwordChanged")}
          </p>
        )}
        <button className="btn btn-big" type="submit" disabled={loading}>
          {loading ? t("saving") : t("changePasswordBtn")}
        </button>
      </form>
    </div>
  );
}
