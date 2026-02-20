import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { cls, variants } from "@/theme";
import { API_BASE_URL } from "../services/api.config.ts";
import { isAuthenticated, clearToken } from "../utils/auth";
import { checkAuth } from "../services/auth.api";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(isAuthenticated());

  useEffect(() => {
    if (!isAuthenticated()) return;
    checkAuth()
      .then(() => navigate("/drive"))
      .catch(() => { clearToken(); setChecking(false); });
  }, [navigate]);

  const handleLogin = () => { window.location.href = `${API_BASE_URL}/auth/google`; };

  if (checking) {
    return (
      <div className={cn("flex items-center justify-center h-screen", cls.bg.page)}>
        <div className="text-center">
          <div className={cn("w-5 h-5 mx-auto mb-3 border", variants.spinner)} />
          <p className={cn(cls.size.xs, cls.text.muted)}>Validating session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-center h-screen", cls.bg.page)}>
      <div className="w-full max-w-xs">

        {/* Logo + title */}
        <div className="flex flex-col items-center mb-8">
          <div className={cn(
            "w-9 h-9 flex items-center justify-center mb-4",
            cls.bg.brand,
            cls.radius.md,
          )}>
            <svg viewBox="0 0 24 24" fill="white" width="16" height="16">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className={cn(cls.size.base, cls.weight.semibold, cls.text.primary)}>
            Personal Bot
          </h1>
          <p className={cn("mt-1 text-center", cls.size.xs, cls.text.muted)}>
            Connect your Google Drive to get started
          </p>
        </div>

        {/* Sign-in card */}
        <div className={cn("border px-6 py-6", cls.border.base, cls.radius.md, cls.bg.page)}>
          <button
            type="button"
            onClick={handleLogin}
            className={cn(variants.btn, "w-full justify-center gap-2.5 py-2")}
          >
            <GoogleIcon />
            Sign in with Google
          </button>
        </div>

        <p className={cn("text-center mt-5", "text-[11px]", cls.text.muted)}>
          Your data stays private and secure.
        </p>
      </div>
    </div>
  );
}
