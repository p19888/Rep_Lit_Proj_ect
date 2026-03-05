import { useParams, Link } from "wouter";
import { useEmployee, useRecordDeduction } from "@/hooks/use-employees";
import { useMedicalRecords, useCreateMedicalRecord, useDeleteMedicalRecord, useUpdateMedicalRecord } from "@/hooks/use-medical-records";
import { useDependants, useUpdateDependant } from "@/hooks/use-dependants";
import { AppLayout } from "@/components/layout/app-layout";
import { ThresholdCard } from "@/components/ui/threshold-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Calendar, FileText, Loader2, Trash2, AlertTriangle, MinusCircle, Pencil, Users, User, KeyRound, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const employeeId = parseInt(id, 10);

  const { data: employee, isLoading: isEmpLoading } = useEmployee(employeeId);
  const { data: records, isLoading: isRecLoading } = useMedicalRecords(employeeId);
  const { data: dependants, isLoading: isDepsLoading } = useDependants(employeeId);
  const createRecord = useCreateMedicalRecord(employeeId);
  const deleteRecord = useDeleteMedicalRecord(employeeId);
  const updateRecord = useUpdateMedicalRecord(employeeId);
  const recordDeduction = useRecordDeduction(employeeId);
  const updateDependant = useUpdateDependant(employeeId);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "", dependantId: "employee", visitDate: new Date().toISOString().split('T')[0] });

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; description: string } | null>(null);

  type EditRecord = { id: number; description: string; amount: string; visitDate: string; dependantId: string };
  const [editTarget, setEditTarget] = useState<EditRecord | null>(null);

  const [isDeductionDialogOpen, setIsDeductionDialogOpen] = useState(false);
  const [deductionAmount, setDeductionAmount] = useState("");
  const [deductionMonth, setDeductionMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [deductionNote, setDeductionNote] = useState("");

  // Dependant rename state
  const [editingDep, setEditingDep] = useState<{ id: number; name: string } | null>(null);

  // Reset password state
  const [isResetPwOpen, setIsResetPwOpen] = useState(false);
  const [resetPw, setResetPw] = useState("");
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetPwError, setResetPwError] = useState("");
  const [resetPwSuccess, setResetPwSuccess] = useState("");
  const [isResetPwPending, setIsResetPwPending] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetPwError("");
    setResetPwSuccess("");
    if (resetPw.length < 6) {
      setResetPwError("Password must be at least 6 characters.");
      return;
    }
    setIsResetPwPending(true);
    try {
      const res = await fetch(`/api/employees/${employeeId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: resetPw }),
        credentials: "include",
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || "Failed to reset password");
      setResetPwSuccess(body.message);
      setResetPw("");
    } catch (err: any) {
      setResetPwError(err.message || "Something went wrong.");
    } finally {
      setIsResetPwPending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const depId = formData.dependantId === "employee" ? null : parseInt(formData.dependantId);
    createRecord.mutate(
      { description: formData.description, amount: Math.round(parseFloat(formData.amount) * 100), dependantId: depId, visitDate: formData.visitDate },
      {
        onSuccess: () => {
          setIsAddDialogOpen(false);
          setFormData({ description: "", amount: "", dependantId: "employee", visitDate: new Date().toISOString().split('T')[0] });
        },
      }
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteRecord.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const openEdit = (record: { id: number; description: string; amount: number; visitDate: string | Date; dependantId: number | null }) => {
    setEditTarget({
      id: record.id,
      description: record.description,
      amount: String(record.amount / 100),
      visitDate: format(new Date(record.visitDate), 'yyyy-MM-dd'),
      dependantId: record.dependantId ? String(record.dependantId) : "employee",
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const depId = editTarget.dependantId === "employee" ? null : parseInt(editTarget.dependantId);
    updateRecord.mutate(
      {
        id: editTarget.id,
        data: {
          description: editTarget.description,
          amount: Math.round(parseFloat(editTarget.amount) * 100),
          visitDate: new Date(editTarget.visitDate).toISOString(),
          dependantId: depId,
        },
      },
      { onSuccess: () => setEditTarget(null) }
    );
  };

  const handleDeductionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cents = Math.round(parseFloat(deductionAmount) * 100);
    recordDeduction.mutate({ amount: cents, deductionMonth, note: deductionNote || undefined }, {
      onSuccess: () => {
        setIsDeductionDialogOpen(false);
        setDeductionAmount("");
        setDeductionNote("");
      },
    });
  };

  const handleRenameDep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDep) return;
    updateDependant.mutate(
      { id: editingDep.id, name: editingDep.name, relationship: editingDep.name },
      { onSuccess: () => setEditingDep(null) }
    );
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-SL', { style: 'currency', currency: 'SLE', currencyDisplay: 'code' }).format(cents / 100).replace('SLE', 'SLL');
  };

  const getDependantLabel = (dependantId: number | null) => {
    if (!dependantId) return null;
    return dependants?.find(d => d.id === dependantId)?.name || `Dependant`;
  };

  // Group totals per person
  const personTotals = () => {
    if (!records || !dependants) return [];
    const groups: { label: string; total: number; isEmployee: boolean }[] = [
      { label: employee?.name || "Employee", total: 0, isEmployee: true }
    ];
    for (const dep of dependants) {
      groups.push({ label: dep.name, total: 0, isEmployee: false });
    }
    for (const rec of records) {
      if (!rec.dependantId) {
        groups[0].total += rec.amount;
      } else {
        const idx = dependants.findIndex(d => d.id === rec.dependantId);
        if (idx >= 0) groups[idx + 1].total += rec.amount;
      }
    }
    return groups.filter(g => g.total > 0 || g.isEmployee);
  };

  if (isEmpLoading || isRecLoading || isDepsLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!employee) return <AppLayout title="Not Found" />;

  const totalSpent = employee.totalSpent || 0;
  const deductedAmount = employee.deductedAmount || 0;
  const effectiveSpent = Math.max(0, totalSpent - deductedAmount);
  const excessAmount = Math.max(0, effectiveSpent - employee.medicalThreshold);
  const isOver = effectiveSpent > employee.medicalThreshold;

  const personList = personTotals();

  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/admin" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Directory
        </Link>
        <div className="flex justify-between items-end flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-display font-bold text-white tracking-tight">{employee.name}</h2>
            <p className="text-muted-foreground mt-1">@{employee.username}</p>
            {employee.email && <p className="text-sm mt-0.5" style={{ color: 'rgba(10,180,230,0.7)' }}>{employee.email}</p>}
          </div>

          <div className="flex items-center gap-2">
            {/* Reset Password Dialog */}
            <Dialog open={isResetPwOpen} onOpenChange={(open) => { setIsResetPwOpen(open); if (!open) { setResetPw(""); setResetPwError(""); setResetPwSuccess(""); setShowResetPw(false); } }}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-white/10 text-muted-foreground hover:text-white hover:bg-white/5" data-testid="button-reset-password">
                  <KeyRound className="w-4 h-4 mr-2" />
                  Reset Password
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[400px] bg-card border-white/10">
                <DialogHeader>
                  <DialogTitle className="text-xl font-display flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-primary" />
                    Reset Employee Password
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground text-sm mt-1">
                    Set a new temporary password for <span className="text-white font-medium">{employee?.name}</span>. They will be required to change it and set up a security question on next login.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleResetPassword} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>New Temporary Password</Label>
                    <div className="relative">
                      <Input
                        type={showResetPw ? "text" : "password"}
                        required
                        value={resetPw}
                        onChange={e => setResetPw(e.target.value)}
                        className="bg-black/20 border-white/10 pr-10"
                        placeholder="Min. 6 characters"
                        data-testid="input-reset-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPw(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                        tabIndex={-1}
                      >
                        {showResetPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  {resetPwError && <p className="text-sm text-destructive font-medium" data-testid="text-reset-error">{resetPwError}</p>}
                  {resetPwSuccess && <p className="text-sm text-green-400 font-medium" data-testid="text-reset-success">{resetPwSuccess}</p>}
                  <Button type="submit" className="w-full bg-primary" disabled={isResetPwPending} data-testid="button-confirm-reset">
                    {isResetPwPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reset Password"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {isOver && (
              <Dialog open={isDeductionDialogOpen} onOpenChange={setIsDeductionDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
                    onClick={() => setDeductionAmount((excessAmount / 100).toFixed(2))}
                    data-testid="button-record-deduction"
                  >
                    <MinusCircle className="w-4 h-4 mr-2" />
                    Record Salary Deduction
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[420px] bg-card border-white/10">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-display flex items-center gap-2">
                      <MinusCircle className="w-5 h-5 text-amber-400" />
                      Record Salary Deduction
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground text-sm mt-1">
                      Enter the amount deducted from this employee's salary to cover excess medical allowance.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Current excess</span>
                      <span className="text-amber-400 font-semibold">{formatCurrency(excessAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Total spent</span>
                      <span className="text-white">{formatCurrency(totalSpent)}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Allowance threshold</span>
                      <span className="text-white">{formatCurrency(employee.medicalThreshold)}</span>
                    </div>
                  </div>

                  <form onSubmit={handleDeductionSubmit} className="space-y-4 mt-2">
                    <div className="space-y-2">
                      <Label>Salary Month</Label>
                      <Input
                        required
                        type="month"
                        value={deductionMonth}
                        onChange={e => setDeductionMonth(e.target.value)}
                        min={`${new Date().getFullYear() - 5}-01`}
                        max={new Date().toISOString().slice(0, 7)}
                        pattern="\d{4}-(0[1-9]|1[0-2])"
                        className="bg-black/20 border-white/10"
                        data-testid="input-deduction-month"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Deduction Amount (SLL)</Label>
                      <Input
                        required
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={deductionAmount}
                        onChange={e => setDeductionAmount(e.target.value)}
                        className="bg-black/20 border-white/10"
                        placeholder={String((excessAmount / 100).toFixed(2))}
                        data-testid="input-deduction-amount"
                      />
                      <p className="text-xs text-muted-foreground">Excess is {formatCurrency(excessAmount)}.</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Note <span className="text-muted-foreground font-normal">(optional)</span></Label>
                      <Input
                        type="text"
                        value={deductionNote}
                        onChange={e => setDeductionNote(e.target.value)}
                        className="bg-black/20 border-white/10"
                        placeholder="e.g. Excess medical deduction"
                        data-testid="input-deduction-note"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-500/90 text-black font-semibold"
                      disabled={recordDeduction.isPending}
                      data-testid="button-confirm-deduction"
                    >
                      {recordDeduction.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Deduction"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/20" data-testid="button-add-record">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Record
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
                <DialogHeader>
                  <DialogTitle className="text-xl font-display">Log Medical Visit</DialogTitle>
                  <DialogDescription className="text-muted-foreground text-sm">
                    Enter the details for this medical visit record.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Record For</Label>
                    <Select value={formData.dependantId} onValueChange={v => setFormData({ ...formData, dependantId: v })}>
                      <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-record-for">
                        <SelectValue placeholder="Select person" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-white/10">
                        <SelectItem value="employee">
                          <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> {employee.name} (Employee)</span>
                        </SelectItem>
                        {dependants?.map(dep => (
                          <SelectItem key={dep.id} value={String(dep.id)}>
                            <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary" /> {dep.name}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Visit Date</Label>
                    <Input
                      required
                      type="date"
                      value={formData.visitDate}
                      onChange={e => setFormData({ ...formData, visitDate: e.target.value })}
                      min="2012-01-01"
                      max={new Date().toISOString().split('T')[0]}
                      className="bg-black/20 border-white/10"
                      data-testid="input-visit-date"
                    />
                    <p className="text-xs text-muted-foreground">Historical records (before this month) will not trigger email notifications.</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Description / Reason</Label>
                    <Input
                      required
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="bg-black/20 border-white/10"
                      placeholder="General Checkup"
                      data-testid="input-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cost (SLL)</Label>
                    <Input
                      required
                      type="number"
                      step="1"
                      min="0"
                      value={formData.amount}
                      onChange={e => setFormData({ ...formData, amount: e.target.value })}
                      className="bg-black/20 border-white/10"
                      placeholder="150000"
                      data-testid="input-amount"
                    />
                  </div>
                  <Button type="submit" className="w-full mt-2" disabled={createRecord.isPending} data-testid="button-save-record">
                    {createRecord.isPending ? "Saving..." : "Save Record"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Edit Record Dialog */}
      <Dialog open={!!editTarget} onOpenChange={(open) => { if (!open) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-display flex items-center gap-2">
              <Pencil className="w-4 h-4 text-primary" />
              Edit Medical Record
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Correct the details of this visitation record.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Record For</Label>
              <Select
                value={editTarget?.dependantId || "employee"}
                onValueChange={v => setEditTarget(t => t ? { ...t, dependantId: v } : t)}
              >
                <SelectTrigger className="bg-black/20 border-white/10" data-testid="select-edit-record-for">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="employee">
                    <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> {employee.name} (Employee)</span>
                  </SelectItem>
                  {dependants?.map(dep => (
                    <SelectItem key={dep.id} value={String(dep.id)}>
                      <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary" /> {dep.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Visit Date</Label>
              <Input
                required
                type="date"
                value={editTarget?.visitDate || ""}
                onChange={e => setEditTarget(t => t ? { ...t, visitDate: e.target.value } : t)}
                max={new Date().toISOString().split('T')[0]}
                className="bg-black/20 border-white/10"
                data-testid="input-edit-visit-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Description / Reason</Label>
              <Input
                required
                value={editTarget?.description || ""}
                onChange={e => setEditTarget(t => t ? { ...t, description: e.target.value } : t)}
                className="bg-black/20 border-white/10"
                placeholder="General Checkup"
                data-testid="input-edit-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Cost (SLL)</Label>
              <Input
                required
                type="number"
                step="1"
                min="0"
                value={editTarget?.amount || ""}
                onChange={e => setEditTarget(t => t ? { ...t, amount: e.target.value } : t)}
                className="bg-black/20 border-white/10"
                placeholder="150000"
                data-testid="input-edit-amount"
              />
            </div>
            <Button type="submit" className="w-full bg-primary" disabled={updateRecord.isPending} data-testid="button-save-edit-record">
              {updateRecord.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Record Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-[400px] bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-display flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Delete Record
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm mt-2">
              Are you sure you want to permanently delete this record?
              <span className="block mt-2 text-white font-medium">"{deleteTarget?.description}"</span>
              <span className="block mt-1 text-xs text-muted-foreground">This action cannot be undone.</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 border-white/10" onClick={() => setDeleteTarget(null)} disabled={deleteRecord.isPending} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button className="flex-1 bg-destructive hover:bg-destructive/90 text-white" onClick={handleConfirmDelete} disabled={deleteRecord.isPending} data-testid="button-confirm-delete">
              {deleteRecord.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete Record"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename Dependant Dialog */}
      <Dialog open={!!editingDep} onOpenChange={(open) => { if (!open) setEditingDep(null); }}>
        <DialogContent className="sm:max-w-[380px] bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-lg font-display flex items-center gap-2">
              <Pencil className="w-4 h-4 text-primary" />
              Rename Dependant
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">Update the name for this dependant.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRenameDep} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                required
                value={editingDep?.name || ""}
                onChange={e => setEditingDep(d => d ? { ...d, name: e.target.value } : d)}
                className="bg-black/20 border-white/10"
                data-testid="input-dependant-name"
              />
            </div>
            <Button type="submit" className="w-full" disabled={updateDependant.isPending} data-testid="button-save-dependant">
              {updateDependant.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <ThresholdCard
            totalSpent={totalSpent}
            threshold={employee.medicalThreshold}
            deductedAmount={deductedAmount}
          />

          {/* Dependants Panel */}
          <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
            <div className="p-4 border-b border-white/5 bg-white/[0.02]">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Dependants
              </h3>
            </div>
            <div className="divide-y divide-white/5">
              {dependants?.map(dep => {
                const depSpent = records?.filter(r => r.dependantId === dep.id).reduce((s, r) => s + r.amount, 0) || 0;
                return (
                  <div key={dep.id} className="flex items-center justify-between px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{dep.name}</p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(depSpent)} spent</p>
                    </div>
                    <button
                      onClick={() => setEditingDep({ id: dep.id, name: dep.name })}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0 ml-2"
                      title="Rename dependant"
                      data-testid={`button-rename-dependant-${dep.id}`}
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
            {personList.length > 1 && (
              <div className="px-4 py-3 border-t border-white/5 bg-white/[0.02]">
                <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Spending Breakdown</p>
                {personList.map((p, i) => (
                  <div key={i} className="flex justify-between text-xs py-0.5">
                    <span className={p.isEmployee ? "text-white" : "text-muted-foreground"}>{p.label}</span>
                    <span className="font-medium text-white">{formatCurrency(p.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
            <div className="p-6 border-b border-white/5 bg-white/[0.02]">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Visitation History
                {records && records.length > 0 && (
                  <span className="ml-auto text-xs font-normal text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
                    {records.length} record{records.length !== 1 ? 's' : ''}
                  </span>
                )}
              </h3>
            </div>
            <Table>
              <TableHeader className="bg-transparent">
                <TableRow className="hover:bg-transparent border-white/5">
                  <TableHead className="font-semibold text-white w-32">Date</TableHead>
                  <TableHead className="font-semibold text-white">For</TableHead>
                  <TableHead className="font-semibold text-white">Description</TableHead>
                  <TableHead className="font-semibold text-white text-right">Amount</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!records || records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground border-white/5">
                      No medical records logged yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => {
                    const depLabel = getDependantLabel(record.dependantId);
                    return (
                      <TableRow key={record.id} className="border-white/5 hover:bg-white/[0.02]" data-testid={`row-record-${record.id}`}>
                        <TableCell className="text-muted-foreground whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5" />
                            {format(new Date(record.visitDate), 'MMM d, yyyy')}
                          </div>
                        </TableCell>
                        <TableCell>
                          {depLabel ? (
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
                              <Users className="w-3 h-3" />
                              {depLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 font-medium">
                              <User className="w-3 h-3" />
                              Employee
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium text-white">{record.description}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(record.amount)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEdit(record)}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                              title="Edit record"
                              data-testid={`button-edit-record-${record.id}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ id: record.id, description: record.description })}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                              title="Delete record"
                              data-testid={`button-delete-record-${record.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
