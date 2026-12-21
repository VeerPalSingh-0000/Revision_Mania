// src/components/Signup.jsx
import React, { useState, useMemo } from "react";
import { Mail, Lock, User, Eye, EyeOff, Check } from "lucide-react";
import { signUp, signInWithGoogle } from "./Auth.jsx";
import { useToast } from "../ui/Toast.jsx";
import { Button } from "../ui/Button.jsx";
import { Field, Input } from "../ui/Input.jsx";
import { AuthLayout, GoogleIcon } from "./AuthLayout.jsx";

function computeStrength(password) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  const classes = [checks.upper, checks.number, checks.symbol].filter(Boolean).length;
  let score = 0;
  if (password.length >= 10 && classes >= 3) score = 4;
  else if (password.length >= 8 && classes >= 2) score = 3;
  else if (password.length >= 6) score = 2;
  else if (password.length > 0) score = 1;
  return { score, checks };
}

const STRENGTH_META = [
  null,
  { label: "Weak", color: "bg-danger", text: "text-danger" },
  { label: "Fair", color: "bg-warning", text: "text-warning" },
  { label: "Good", color: "bg-success", text: "text-success" },
  { label: "Strong", color: "bg-success", text: "text-success" },
];

export default function SignUp({ onSwitchToSignIn, onBackToLanding }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const { addToast } = useToast();

  const { score, checks } = useMemo(() => computeStrength(password), [password]);
  const meta = STRENGTH_META[score];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError("");
    setIsLoading(true);
    const { error } = await signUp(email, password, { displayName: name.trim() });
    if (error) {
      setFieldError(error);
      addToast(error, "error");
    }
    setIsLoading(false);
  };

  const handleGoogleSignUp = async () => {
    setFieldError("");
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    if (error) addToast(error, "error");
    setIsLoading(false);
  };

  return (
    <AuthLayout onBack={onBackToLanding}>
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-[36px] leading-[1.08] text-text-1">
            Create your account.
          </h1>
          <p className="text-[14px] text-text-3 mt-1.5">
            Free forever. Takes 20 seconds.
          </p>
        </header>

        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          leftIcon={<GoogleIcon />}
          onClick={handleGoogleSignUp}
          disabled={isLoading}
        >
          Continue with Google
        </Button>

        <div className="flex items-center gap-3 text-[12px] text-text-4">
          <hr className="flex-1 border-line" />
          <span>or continue with email</span>
          <hr className="flex-1 border-line" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full name" htmlFor="signup-name">
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              leftIcon={<User className="h-4 w-4" />}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Field>

          <Field label="Email" htmlFor="signup-email">
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldError("");
              }}
              required
            />
          </Field>

          <Field label="Password" htmlFor="signup-password" error={fieldError || undefined}>
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="p-1 text-text-3 hover:text-text-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldError("");
              }}
              required
            />
          </Field>

          {password.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((seg) => (
                    <span
                      key={seg}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        seg <= score ? meta.color : "bg-surface-3"
                      }`}
                    />
                  ))}
                </div>
                {meta && (
                  <span className={`text-[12px] font-medium ${meta.text}`}>
                    {meta.label}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1 text-[12px] text-text-3">
                {[
                  { ok: checks.length, label: "8+ characters" },
                  { ok: checks.upper, label: "Uppercase letter" },
                  { ok: checks.number, label: "Number" },
                  { ok: checks.symbol, label: "Symbol" },
                ].map((c) => (
                  <span
                    key={c.label}
                    className={`inline-flex items-center gap-1 ${c.ok ? "text-success" : "text-text-4"}`}
                  >
                    <Check className="h-3 w-3" /> {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isLoading}
          >
            Create account
          </Button>
        </form>

        <p className="text-center text-[13px] text-text-3">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="font-medium text-accent hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}
