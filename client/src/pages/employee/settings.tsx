import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useChangePassword, useSetSecurityQuestion } from "@/hooks/use-auth";
import { KeyRound, ShieldQuestion, Loader2, Info, Eye, EyeOff } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

export default function EmployeeSettings() {
  const changePassword = useChangePassword();
  const setSecurityQuestion = useSetSecurityQuestion();

  const [passForm, setPassForm] = useState({ newPassword: "", confirmPassword: "" });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passError, setPassError] = useState("");

  const [securityForm, setSecurityForm] = useState({ question: "", answer: "", confirmAnswer: "" });
  const [securityError, setSecurityError] = useState("");

  const strength = getPasswordStrength(passForm.newPassword);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    if (passForm.newPassword.length < 6) {
      setPassError("Password must be at least 6 characters.");
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassError("Passwords do not match.");
      return;
    }
    changePassword.mutate(passForm.newPassword, {
      onSuccess: () => setPassForm({ newPassword: "", confirmPassword: "" }),
      onError: (err: any) => setPassError(err.message),
    });
  };

  const handleSecuritySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError("");
    if (!securityForm.question) {
      setSecurityError("Please select a security question.");
      return;
    }
    if (securityForm.answer !== securityForm.confirmAnswer) {
      setSecurityError("Answers do not match.");
      return;
    }
    setSecurityQuestion.mutate(
      { question: securityForm.question, answer: securityForm.answer },
      {
        onSuccess: () => setSecurityForm({ question: "", answer: "", confirmAnswer: "" }),
        onError: (err: any) => setSecurityError(err.message),
      }
    );
  };

  return (
    <AppLayout title="Account Settings" subtitle="Change your password and set up password recovery.">
      <div className="max-w-2xl space-y-8">

        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-white">
              <KeyRound className="w-5 h-5 text-primary" />
              Change Password
            </h3>
          </div>
          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-5">
            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  required
                  data-testid="input-new-password"
                  value={passForm.newPassword}
                  onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })}
                  className="bg-black/20 border-white/10 pr-10"
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                    <span>Hints</span>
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
              <Label>Confirm New Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  required
                  data-testid="input-confirm-password"
                  value={passForm.confirmPassword}
                  onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                  className="bg-black/20 border-white/10 pr-10"
                  placeholder="Repeat new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {passError && <p className="text-sm text-destructive font-medium">{passError}</p>}
            <Button type="submit" className="w-full bg-primary" disabled={changePassword.isPending} data-testid="button-change-password">
              {changePassword.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
            </Button>
          </form>
        </Card>

        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-white">
              <ShieldQuestion className="w-5 h-5 text-primary" />
              Password Recovery Question
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Set this so you can reset your own password if forgotten — without admin help.</p>
          </div>
          <form onSubmit={handleSecuritySubmit} className="p-6 space-y-5">
            <div className="space-y-2">
              <Label>Security Question</Label>
              <Select value={securityForm.question} onValueChange={v => setSecurityForm({ ...securityForm, question: v })}>
                <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-security-question">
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
                  data-testid="input-security-answer"
                  value={securityForm.answer}
                  onChange={e => setSecurityForm({ ...securityForm, answer: e.target.value })}
                  className="bg-black/20 border-white/10"
                  placeholder="Your answer"
                />
              </div>
              <div className="space-y-2">
                <Label>Confirm Answer</Label>
                <Input
                  type="text"
                  required
                  data-testid="input-confirm-answer"
                  value={securityForm.confirmAnswer}
                  onChange={e => setSecurityForm({ ...securityForm, confirmAnswer: e.target.value })}
                  className="bg-black/20 border-white/10"
                  placeholder="Repeat answer"
                />
              </div>
            </div>
            {securityError && <p className="text-sm text-destructive font-medium">{securityError}</p>}
            <Button type="submit" className="w-full bg-primary" disabled={setSecurityQuestion.isPending} data-testid="button-save-security">
              {setSecurityQuestion.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Recovery Question"}
            </Button>
          </form>
        </Card>

      </div>
    </AppLayout>
  );
}
