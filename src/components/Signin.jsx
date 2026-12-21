// src/components/Signin.jsx
import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { signIn, signInWithGoogle, resetPassword } from "./Auth.jsx";
import { useToast } from "../ui/Toast.jsx";
import { Button } from "../ui/Button.jsx";
import { Field, Input } from "../ui/Input.jsx";
import { AuthLayout, GoogleIcon } from "./AuthLayout.jsx";

export default function SignIn({ onSwitchToSignUp, onBackToLanding }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const [resetNote, setResetNote] = useState("");
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError("");
    setResetNote("");
    setIsLoading(true);
    const { error } = await signIn(email, password);
    if (error) {
      setFieldError(error);
      addToast(error, "error");
    }
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setFieldError("");
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      addToast(error, "error");
    }
    setIsLoading(false);
  };

  const handlePasswordReset = async () => {
    setFieldError("");
    setResetNote("");
    if (!email.trim()) {
      setFieldError("Enter your email first to receive a reset link.");
      return;
    }
    setIsLoading(true);
    const { error } = await resetPassword(email.trim());
    if (error) {
      setFieldError(error);
    } else {
      const msg = `Reset link sent to ${email.trim()}.`;
      setResetNote(msg);
      addToast(msg, "success");
    }
    setIsLoading(false);
  };

  return (
    <AuthLayout onBack={onBackToLanding}>
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-[36px] leading-[1.08] text-text-1">
            Welcome back.
          </h1>
          <p className="text-[14px] text-text-3 mt-1.5">
            Pick up where you left off.
          </p>
        </header>

        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          leftIcon={<GoogleIcon />}
          onClick={handleGoogleSignIn}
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
          <Field label="Email" htmlFor="signin-email" error={fieldError && !password ? fieldError : undefined}>
            <Input
              id="signin-email"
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

          <Field
            label="Password"
            htmlFor="signin-password"
            error={fieldError && password ? fieldError : undefined}
            rightSlot={
              <button
                type="button"
                onClick={handlePasswordReset}
                className="text-[12px] font-medium text-accent hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            }
          >
            <Input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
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

          {resetNote && (
            <p className="text-[12px] text-success" role="status">
              {resetNote}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isLoading}
          >
            Sign in
          </Button>
        </form>

        <p className="text-center text-[13px] text-text-3">
          New to Abhyas?{" "}
          <button
            type="button"
            onClick={onSwitchToSignUp}
            className="font-medium text-accent hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}
