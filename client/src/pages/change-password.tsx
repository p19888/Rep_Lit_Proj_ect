import { useState } from "react";
import { useChangePassword, useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Loader2 } from "lucide-react";
import { Redirect } from "wouter";

export default function ChangePassword() {
  const { user, isLoading } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const changePassword = useChangePassword();

  if (isLoading) return null;
  if (!user) return <Redirect to="/" />;
  if (!user.requirePasswordChange) return <Redirect to={user.role === 'admin' ? '/admin' : '/employee'} />;

  const handleSubmit = (e: React.FormEvent) => {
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

    changePassword.mutate(password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md p-8 glass-panel rounded-3xl relative z-10 animate-in-slide">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 border border-primary/20">
            <KeyRound className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight text-center">
            Update Required
          </h1>
          <p className="text-muted-foreground mt-2 text-center text-sm">
            For security reasons, please change your default password before continuing.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black/20 border-white/10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm">Confirm Password</Label>
            <Input
              id="confirm"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="bg-black/20 border-white/10"
            />
          </div>

          {error && <p className="text-sm text-destructive font-medium">{error}</p>}

          <Button 
            type="submit" 
            className="w-full h-11 bg-primary hover:bg-primary/90"
            disabled={changePassword.isPending}
          >
            {changePassword.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
