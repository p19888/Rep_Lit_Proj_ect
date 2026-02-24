import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, ShieldQuestion, Loader2, Eye, EyeOff, ShieldCheck, Info } from "lucide-react";
import { Redirect, useLocation } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your primary school?",
  "What was the make of your first car?",
  "What is the name of the street you grew up on?",
  "What was your childhood nickname?",
];

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: "Empty", color: "bg-white/10", textColor: "text-white/20" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-destructive", textColor: "text-destructive" };
  if (score <= 2) return { score: 2, label: "Medium", color: "bg-amber-500", textColor: "text-amber-500" };
  if (score <= 3) return { score: 3, label: "Strong", color: "bg-primary", textColor: "text-primary" };
  return { score: 4, label: "Very Strong", color: "bg-success", textColor: "text-success" };
}

export default function ChangePassword() {
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [securityAnswerConfirm, setSecurityAnswerConfirm] = useState("");

  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  if (isLoading) return null;
  if (!user) return <Redirect to="/" />;
  if (!user.requirePasswordChange) return <Redirect to={user.role === 'admin' ? '/admin' : '/employee'} />;

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!securityQuestion) {
      setError("Please select a security question.");
      return;
    }
    if (!securityAnswer.trim()) {
      setError("Please enter an answer to your security question.");
      return;
    }
    if (securityAnswer.trim() !== securityAnswerConfirm.trim()) {
      setError("Security question answers do not match.");
      return;
    }

    setIsPending(true);
    try {
      const pwRes = await fetch(api.auth.changePassword.path, {
        method: api.auth.changePassword.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        credentials: "include",
      });
      const pwBody = await pwRes.json();
      if (!pwRes.ok) {
        throw new Error(pwBody.message || "Failed to change password");
      }

      const sqRes = await fetch(api.auth.setSecurityQuestion.path, {
        method: api.auth.setSecurityQuestion.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: securityQuestion, answer: securityAnswer.trim() }),
        credentials: "include",
      });
      if (!sqRes.ok) {
        const body = await sqRes.json();
        throw new Error(body.message || "Failed to save security question");
      }

      queryClient.setQueryData([api.auth.me.path], { ...pwBody, securityQuestion });
      setLocation(pwBody.role === 'admin' ? '/admin' : '/employee');
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-lg p-8 glass-panel rounded-3xl relative z-10 animate-in-slide">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 border border-primary/20">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight text-center">
            Account Security Setup
          </h1>
          <p className="text-muted-foreground mt-2 text-center text-sm">
            Please update your credentials to secure your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Password Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black tracking-[0.25em] text-primary uppercase">
              <KeyRound className="w-3.5 h-3.5" />
              Security Credentials
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-black/20 border-white/10 pr-10 h-11"
                  placeholder="Min. 6 characters"
                  data-testid="input-new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  tabIndex={-1}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Strength Meter */}
              <div className="pt-1">
                <div className="flex gap-1 h-1 w-full">
                  <div className={`h-full flex-1 rounded-full transition-colors duration-500 ${strength.score >= 1 ? strength.color : 'bg-white/5'}`} />
                  <div className={`h-full flex-1 rounded-full transition-colors duration-500 ${strength.score >= 2 ? strength.color : 'bg-white/5'}`} />
                  <div className={`h-full flex-1 rounded-full transition-colors duration-500 ${strength.score >= 3 ? strength.color : 'bg-white/5'}`} />
                  <div className={`h-full flex-1 rounded-full transition-colors duration-500 ${strength.score >= 4 ? strength.color : 'bg-white/5'}`} />
                </div>
                <div className="flex justify-between items-center mt-1.5">
                  <p className={`text-[9px] uppercase font-black tracking-wider ${strength.textColor}`}>{strength.label}</p>
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground group relative cursor-help">
                    <Info className="w-3 h-3" />
                    <span>Password Hints</span>
                    <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-card border border-white/10 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      <p className="text-[10px] leading-relaxed text-white/70">
                        Use 8+ characters with uppercase letters, numbers, and symbols for a stronger password.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirm"
                  type={showConfirm ? "text" : "password"}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="bg-black/20 border-white/10 pr-10 h-11"
                  placeholder="Repeat new password"
                  data-testid="input-confirm-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  tabIndex={-1}
                  data-testid="button-toggle-confirm"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5" />

          {/* Security Question Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black tracking-[0.25em] text-primary uppercase">
              <ShieldQuestion className="w-3.5 h-3.5" />
              Recovery Question
            </div>

            <div className="space-y-2">
              <Label>Security Question</Label>
              <Select value={securityQuestion} onValueChange={setSecurityQuestion}>
                <SelectTrigger className="bg-black/20 border-white/10 h-11" data-testid="select-security-question">
                  <SelectValue placeholder="Choose a question..." />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  {SECURITY_QUESTIONS.map(q => (
                    <SelectItem key={q} value={q}>{q}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Your Answer</Label>
                <Input
                  type="text"
                  required
                  value={securityAnswer}
                  onChange={e => setSecurityAnswer(e.target.value)}
                  className="bg-black/20 border-white/10 h-11"
                  placeholder="Your answer"
                  data-testid="input-security-answer"
                />
              </div>
              <div className="space-y-2">
                <Label>Confirm Answer</Label>
                <Input
                  type="text"
                  required
                  value={securityAnswerConfirm}
                  onChange={e => setSecurityAnswerConfirm(e.target.value)}
                  className="bg-black/20 border-white/10 h-11"
                  placeholder="Repeat answer"
                  data-testid="input-confirm-answer"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-destructive font-medium" data-testid="text-error">{error}</p>}

          <Button
            type="submit"
            className="w-full h-12 text-[15px] font-bold rounded-xl mt-2 transition-all"
            style={{
              background: 'linear-gradient(135deg, #0ab4e6 0%, #006fa0 100%)',
              boxShadow: '0 4px 24px rgba(10,180,230,0.25)',
            }}
            disabled={isPending}
            data-testid="button-submit"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Account Setup"}
          </Button>
        </form>
      </div>
    </div>
  );
}
