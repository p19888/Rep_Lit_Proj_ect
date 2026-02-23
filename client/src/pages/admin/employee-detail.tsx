import { useParams, Link } from "wouter";
import { useEmployee, useRecordDeduction } from "@/hooks/use-employees";
import { useMedicalRecords, useCreateMedicalRecord, useDeleteMedicalRecord, useUpdateMedicalRecord } from "@/hooks/use-medical-records";
import { AppLayout } from "@/components/layout/app-layout";
import { ThresholdCard } from "@/components/ui/threshold-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Calendar, FileText, Loader2, Trash2, AlertTriangle, MinusCircle, Pencil } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const employeeId = parseInt(id, 10);

  const { data: employee, isLoading: isEmpLoading } = useEmployee(employeeId);
  const { data: records, isLoading: isRecLoading } = useMedicalRecords(employeeId);
  const createRecord = useCreateMedicalRecord(employeeId);
  const deleteRecord = useDeleteMedicalRecord(employeeId);
  const updateRecord = useUpdateMedicalRecord(employeeId);
  const recordDeduction = useRecordDeduction(employeeId);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "" });

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; description: string } | null>(null);

  type EditRecord = { id: number; description: string; amount: string; visitDate: string };
  const [editTarget, setEditTarget] = useState<EditRecord | null>(null);

  const [isDeductionDialogOpen, setIsDeductionDialogOpen] = useState(false);
  const [deductionAmount, setDeductionAmount] = useState("");
  const [deductionMonth, setDeductionMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [deductionNote, setDeductionNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRecord.mutate(
      { description: formData.description, amount: Math.round(parseFloat(formData.amount) * 100) },
      {
        onSuccess: () => {
          setIsAddDialogOpen(false);
          setFormData({ description: "", amount: "" });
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

  const openEdit = (record: { id: number; description: string; amount: number; visitDate: string | Date }) => {
    setEditTarget({
      id: record.id,
      description: record.description,
      amount: String(record.amount / 100),
      visitDate: format(new Date(record.visitDate), 'yyyy-MM-dd'),
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateRecord.mutate(
      {
        id: editTarget.id,
        data: {
          description: editTarget.description,
          amount: Math.round(parseFloat(editTarget.amount) * 100),
          visitDate: new Date(editTarget.visitDate).toISOString(),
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

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-SL', { style: 'currency', currency: 'SLE', currencyDisplay: 'code' }).format(cents / 100).replace('SLE', 'SLL');
  };

  if (isEmpLoading || isRecLoading) {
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
          </div>

          <div className="flex items-center gap-2">
            {/* Record Salary Deduction — only visible when over threshold */}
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
                      Enter the amount that has been deducted from this employee's salary to cover their excess medical allowance.
                      Once recorded, the excess allowance display will clear.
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
                      <p className="text-xs text-muted-foreground">
                        Format: <span className="font-mono text-white/60">YYYY-MM</span> &mdash; valid months 01–12, up to current month only.
                      </p>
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
                      <p className="text-xs text-muted-foreground">
                        Excess is {formatCurrency(excessAmount)}. Enter full or partial amount.
                      </p>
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

            {/* Add Medical Record */}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <ThresholdCard
            totalSpent={totalSpent}
            threshold={employee.medicalThreshold}
            deductedAmount={deductedAmount}
          />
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
                  <TableHead className="font-semibold text-white">Description</TableHead>
                  <TableHead className="font-semibold text-white text-right">Amount</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!records || records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-muted-foreground border-white/5">
                      No medical records logged yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => (
                    <TableRow key={record.id} className="border-white/5 hover:bg-white/[0.02]" data-testid={`row-record-${record.id}`}>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(record.visitDate), 'MMM d, yyyy')}
                        </div>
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
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
