import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateProfile, useSetSecurityQuestion } from "@/hooks/use-auth";
import { UserCog, KeyRound, ShieldQuestion, Loader2, CheckCircle2, Github, ExternalLink } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your primary school?",
  "What was the make of your first car?",
  "What is the name of the street you grew up on?",
  "What was your childhood nickname?",
];

export default function AdminSettings() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const setSecurityQuestion = useSetSecurityQuestion();

  const [profileForm, setProfileForm] = useState({
    currentPassword: "",
    newUsername: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileError, setProfileError] = useState("");

  const [securityForm, setSecurityForm] = useState({
    question: "",
    answer: "",
    confirmAnswer: "",
  });
  const [securityError, setSecurityError] = useState("");

  const [githubForm, setGithubForm] = useState({
    repoName: "",
    description: "",
    isPrivate: true,
  });
  const [exportedRepo, setExportedRepo] = useState<{ url: string; name: string; filesExported: number } | null>(null);
  const [githubError, setGithubError] = useState("");

  const exportToGithub = useMutation({
    mutationFn: async (data: { repoName: string; description: string; isPrivate: boolean }) => {
      return apiRequest('/api/github/export', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: (data: any) => {
      setExportedRepo(data);
      setGithubError("");
    },
    onError: (err: any) => {
      setGithubError(err?.message || "Export failed. Please try again.");
    },
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");

    if (!profileForm.newUsername && !profileForm.newPassword) {
      setProfileError("Enter a new username or a new password.");
      return;
    }
    if (profileForm.newPassword && profileForm.newPassword !== profileForm.confirmPassword) {
      setProfileError("New passwords do not match.");
      return;
    }
    if (profileForm.newPassword && profileForm.newPassword.length < 6) {
      setProfileError("New password must be at least 6 characters.");
      return;
    }

    updateProfile.mutate(
      {
        currentPassword: profileForm.currentPassword,
        newUsername: profileForm.newUsername || undefined,
        newPassword: profileForm.newPassword || undefined,
      },
      {
        onSuccess: () => {
          setProfileForm({ currentPassword: "", newUsername: "", newPassword: "", confirmPassword: "" });
        },
        onError: (err: any) => setProfileError(err.message),
      }
    );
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
        onSuccess: () => {
          setSecurityForm({ question: "", answer: "", confirmAnswer: "" });
          setSecurityError("");
        },
        onError: (err: any) => setSecurityError(err.message),
      }
    );
  };

  const handleGithubExport = (e: React.FormEvent) => {
    e.preventDefault();
    setGithubError("");
    setExportedRepo(null);

    const repoName = githubForm.repoName.trim();
    if (!repoName) {
      setGithubError("Repository name is required.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(repoName)) {
      setGithubError("Repository name can only contain letters, numbers, hyphens, underscores, and periods.");
      return;
    }

    exportToGithub.mutate(githubForm);
  };

  return (
    <AppLayout title="Account Settings" subtitle="Manage your admin credentials and security settings.">
      <div className="max-w-2xl space-y-8">

        {/* Profile Update Card */}
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-white">
              <UserCog className="w-5 h-5 text-primary" />
              Update Username or Password
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Your current password is required to confirm any changes.</p>
          </div>
          <form onSubmit={handleProfileSubmit} className="p-6 space-y-5">
            <div className="space-y-2">
              <Label>Current Password <span className="text-destructive">*</span></Label>
              <Input
                type="password"
                required
                data-testid="input-current-password"
                value={profileForm.currentPassword}
                onChange={e => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                className="bg-black/20 border-white/10"
                placeholder="Enter your current password"
              />
            </div>

            <Separator className="border-white/5" />

            <div className="space-y-2">
              <Label>New Username <span className="text-muted-foreground text-xs">(optional)</span></Label>
              <Input
                type="text"
                data-testid="input-new-username"
                value={profileForm.newUsername}
                onChange={e => setProfileForm({ ...profileForm, newUsername: e.target.value })}
                className="bg-black/20 border-white/10"
                placeholder={user?.username || "Enter new username"}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>New Password <span className="text-muted-foreground text-xs">(optional)</span></Label>
                <Input
                  type="password"
                  data-testid="input-new-password"
                  value={profileForm.newPassword}
                  onChange={e => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                  className="bg-black/20 border-white/10"
                  placeholder="Min. 6 characters"
                />
              </div>
              <div className="space-y-2">
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  data-testid="input-confirm-password"
                  value={profileForm.confirmPassword}
                  onChange={e => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                  className="bg-black/20 border-white/10"
                  placeholder="Repeat new password"
                />
              </div>
            </div>

            {profileError && <p className="text-sm text-destructive font-medium">{profileError}</p>}

            <Button type="submit" className="w-full bg-primary" disabled={updateProfile.isPending} data-testid="button-update-profile">
              {updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </Button>
          </form>
        </Card>

        {/* Security Question Card */}
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-white">
              <ShieldQuestion className="w-5 h-5 text-primary" />
              Security Question
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Set a security question so you can recover access if needed.</p>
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
                  type="password"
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
                  type="password"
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
              {setSecurityQuestion.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Security Question"}
            </Button>
          </form>
        </Card>

        {/* GitHub Export Card */}
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2 text-white">
              <Github className="w-5 h-5 text-primary" />
              Export to GitHub
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Push the full project source code to a new GitHub repository.</p>
          </div>
          <form onSubmit={handleGithubExport} className="p-6 space-y-5">
            <div className="space-y-2">
              <Label>Repository Name <span className="text-destructive">*</span></Label>
              <Input
                type="text"
                required
                data-testid="input-repo-name"
                value={githubForm.repoName}
                onChange={e => setGithubForm({ ...githubForm, repoName: e.target.value })}
                className="bg-black/20 border-white/10"
                placeholder="e.g. my-project"
              />
              <p className="text-xs text-muted-foreground">Letters, numbers, hyphens, underscores, and periods only.</p>
            </div>

            <div className="space-y-2">
              <Label>Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
              <Input
                type="text"
                data-testid="input-repo-description"
                value={githubForm.description}
                onChange={e => setGithubForm({ ...githubForm, description: e.target.value })}
                className="bg-black/20 border-white/10"
                placeholder="Short description of the project"
              />
            </div>

            <div className="space-y-2">
              <Label>Visibility</Label>
              <Select
                value={githubForm.isPrivate ? "private" : "public"}
                onValueChange={v => setGithubForm({ ...githubForm, isPrivate: v === "private" })}
              >
                <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-repo-visibility">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {githubError && <p className="text-sm text-destructive font-medium" data-testid="text-github-error">{githubError}</p>}

            {exportedRepo && (
              <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4 space-y-2" data-testid="text-export-success">
                <div className="flex items-center gap-2 text-green-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Export successful — {exportedRepo.filesExported} files pushed
                </div>
                <a
                  href={exportedRepo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-primary underline underline-offset-2"
                  data-testid="link-exported-repo"
                >
                  {exportedRepo.name}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary"
              disabled={exportToGithub.isPending}
              data-testid="button-export-github"
            >
              {exportToGithub.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Exporting...</>
              ) : (
                <><Github className="w-4 h-4 mr-2" /> Export to GitHub</>
              )}
            </Button>
          </form>
        </Card>

      </div>
    </AppLayout>
  );
}
