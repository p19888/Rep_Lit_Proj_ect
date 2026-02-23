import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldQuestion, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Step = "username" | "answer" | "newpassword" | "done";

export default function ForgotPassword() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("username");
  const [username, setUsername] = useState("");
  const [securityQuestion, setSecurityQuestion] = useState<string | null>(null);
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await fetch(`/api/auth/security-question?username=${encodeURIComponent(username)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "User not found.");
        return;
      }
      if (!data.question) {
        setError("This account has no security question set. Please contact your administrator.");
        return;
      }
      setSecurityQuestion(data.question);
      setStep("answer");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStep("newpassword");
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, securityAnswer, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Reset failed. Please check your answer and try again.");
        if (data.message?.toLowerCase().includes("answer")) {
          setStep("answer");
          setSecurityAnswer("");
        }
        return;
      }
      setStep("done");
      toast({ title: "Password reset!", description: "You can now log in with your new password." });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <div
        className="absolute inset-0 z-0 opacity-40"
        style={{
          backgroundImage: 'url("https://mir-s3-cdn-cf.behance.net/project_modules/1400/29e314243499385.679124483a991.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-background/70 z-[1]" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none z-[1]" />

      <div className="w-full max-w-md p-8 glass-panel rounded-[2rem] relative z-10 animate-in-slide shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/10">
        {step !== "done" && (
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-5 border border-primary/20">
              <ShieldQuestion className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-display font-black text-white tracking-tight text-center">Reset Password</h1>
            <p className="text-muted-foreground mt-2 text-sm text-center">
              {step === "username" && "Enter your username to begin."}
              {step === "answer" && "Answer your security question."}
              {step === "newpassword" && "Create a new strong password."}
            </p>
          </div>
        )}

        {step === "username" && (
          <form onSubmit={handleUsernameSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>Username</Label>
              <Input
                required
                data-testid="input-username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="bg-black/20 border-white/10 h-12"
                placeholder="Enter your username"
              />
            </div>
            {error && <p className="text-sm text-destructive font-medium">{error}</p>}
            <Button type="submit" className="w-full h-11 bg-primary" disabled={isLoading} data-testid="button-find-account">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Find My Account"}
            </Button>
            <Link href="/" className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-white transition-colors mt-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </Link>
          </form>
        )}

        {step === "answer" && (
          <form onSubmit={handleAnswerSubmit} className="space-y-5">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Your Security Question</p>
              <p className="text-white font-medium">{securityQuestion}</p>
            </div>
            <div className="space-y-2">
              <Label>Your Answer</Label>
              <Input
                required
                data-testid="input-security-answer"
                value={securityAnswer}
                onChange={e => setSecurityAnswer(e.target.value)}
                className="bg-black/20 border-white/10 h-12"
                placeholder="Type your answer"
              />
            </div>
            {error && <p className="text-sm text-destructive font-medium">{error}</p>}
            <Button type="submit" className="w-full h-11 bg-primary" disabled={isLoading} data-testid="button-verify-answer">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Continue"}
            </Button>
            <button type="button" onClick={() => { setStep("username"); setError(""); }} className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-white transition-colors w-full mt-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          </form>
        )}

        {step === "newpassword" && (
          <form onSubmit={handleResetSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input
                type="password"
                required
                data-testid="input-new-password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="bg-black/20 border-white/10 h-12"
                placeholder="Min. 6 characters"
              />
            </div>
            <div className="space-y-2">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                required
                data-testid="input-confirm-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="bg-black/20 border-white/10 h-12"
                placeholder="Repeat new password"
              />
            </div>
            {error && <p className="text-sm text-destructive font-medium">{error}</p>}
            <Button type="submit" className="w-full h-11 bg-primary" disabled={isLoading} data-testid="button-reset-password">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reset Password"}
            </Button>
          </form>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center text-center py-4">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-6 border border-success/20">
              <CheckCircle2 className="w-8 h-8 text-success" />
            </div>
            <h2 className="text-2xl font-display font-black text-white">Password Reset!</h2>
            <p className="text-muted-foreground mt-2 text-sm">Your password has been updated. You can now log in with your new credentials.</p>
            <Link href="/" className="mt-6 inline-block">
              <Button className="bg-primary px-8">Go to Login</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
