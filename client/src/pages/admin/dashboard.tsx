import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from "@/hooks/use-employees";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Users, Search, AlertTriangle, CheckCircle2, ChevronRight, Pencil, Trash2, Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import type { UserResponse } from "@shared/routes";

export default function AdminDashboard() {
  const { data: employees, isLoading } = useEmployees();
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [addFormData, setAddFormData] = useState({ name: "", username: "", password: "", medicalThreshold: "", email: "" });
  const [showPassword, setShowPassword] = useState(false);

  // Edit state
  const [editTarget, setEditTarget] = useState<UserResponse | null>(null);
  const [editForm, setEditForm] = useState({ name: "", username: "", medicalThreshold: "", email: "" });

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<UserResponse | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEmployee.mutate(
      {
        ...addFormData,
        medicalThreshold: Math.round(parseFloat(addFormData.medicalThreshold)),
        email: addFormData.email || undefined,
      },
      {
        onSuccess: () => {
          setIsAddDialogOpen(false);
          setAddFormData({ name: "", username: "", password: "", medicalThreshold: "", email: "" });
        },
      }
    );
  };

  const openEdit = (emp: UserResponse) => {
    setEditTarget(emp);
    setEditForm({
      name: emp.name,
      username: emp.username,
      medicalThreshold: String(emp.medicalThreshold / 100),
      email: emp.email || "",
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateEmployee.mutate(
      {
        id: editTarget.id,
        data: {
          name: editForm.name,
          username: editForm.username,
          medicalThreshold: Math.round(parseFloat(editForm.medicalThreshold) * 100),
          email: editForm.email || null,
        },
      },
      { onSuccess: () => setEditTarget(null) }
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteEmployee.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const filteredEmployees = employees?.filter(e =>
    e.role === 'employee' &&
    (e.name.toLowerCase().includes(search.toLowerCase()) ||
     e.username.toLowerCase().includes(search.toLowerCase()))
  ) || [];

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-SL', { style: 'currency', currency: 'SLE', currencyDisplay: 'code' }).format(cents / 100).replace('SLE', 'SLL');
  };

  if (isLoading) {
    return <AppLayout><div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div></AppLayout>;
  }

  return (
    <AppLayout
      title="Employee Directory"
      subtitle="Manage staff and monitor medical thresholds across the organization."
    >
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search employees..."
            className="pl-10 bg-card border-white/10 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>

        {/* Add Employee Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => { setIsAddDialogOpen(open); if (!open) setShowPassword(false); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground h-11 px-6 shadow-lg shadow-primary/20" data-testid="button-add-employee">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-white/10 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-display">Register New Employee</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm">
                Fill in the details below. The employee must change their password on first login.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input required value={addFormData.name} onChange={e => setAddFormData({ ...addFormData, name: e.target.value })} className="bg-black/20 border-white/10" placeholder="John Doe" data-testid="input-name" />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input required value={addFormData.username} onChange={e => setAddFormData({ ...addFormData, username: e.target.value })} className="bg-black/20 border-white/10" placeholder="jdoe" data-testid="input-username" />
              </div>
              <div className="space-y-2">
                <Label>Initial Password</Label>
                <div className="relative">
                  <Input
                    required
                    type={showPassword ? "text" : "password"}
                    value={addFormData.password}
                    onChange={e => setAddFormData({ ...addFormData, password: e.target.value })}
                    className="bg-black/20 border-white/10 pr-10"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                    data-testid="button-toggle-password"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Employee will be required to change this on first login.</p>
              </div>
              <div className="space-y-2">
                <Label>Medical Threshold (SLL)</Label>
                <Input required type="number" step="1" min="0" value={addFormData.medicalThreshold} onChange={e => setAddFormData({ ...addFormData, medicalThreshold: e.target.value })} className="bg-black/20 border-white/10" placeholder="1000000" data-testid="input-threshold" />
              </div>
              <div className="space-y-2">
                <Label>Email Address <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Input type="email" value={addFormData.email} onChange={e => setAddFormData({ ...addFormData, email: e.target.value })} className="bg-black/20 border-white/10" placeholder="employee@example.com" data-testid="input-email" />
                <p className="text-xs text-muted-foreground">For threshold notifications.</p>
              </div>
              <Button type="submit" className="w-full mt-2" disabled={createEmployee.isPending} data-testid="button-create-employee">
                {createEmployee.isPending ? "Creating..." : "Create Employee"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Employee Dialog */}
      <Dialog open={!!editTarget} onOpenChange={(open) => { if (!open) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-[425px] bg-card border-white/10 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-display flex items-center gap-2">
              <Pencil className="w-4 h-4 text-primary" />
              Edit Employee
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Update the employee's name, username, or medical threshold.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input required value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="bg-black/20 border-white/10" data-testid="input-edit-name" />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input required value={editForm.username} onChange={e => setEditForm({ ...editForm, username: e.target.value })} className="bg-black/20 border-white/10" data-testid="input-edit-username" />
            </div>
            <div className="space-y-2">
              <Label>Medical Threshold (SLL)</Label>
              <Input required type="number" step="1" min="0" value={editForm.medicalThreshold} onChange={e => setEditForm({ ...editForm, medicalThreshold: e.target.value })} className="bg-black/20 border-white/10" data-testid="input-edit-threshold" />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="bg-black/20 border-white/10" placeholder="employee@example.com" data-testid="input-edit-email" />
              <p className="text-xs text-muted-foreground">Used for medical threshold notifications.</p>
            </div>
            <Button type="submit" className="w-full mt-2 bg-primary" disabled={updateEmployee.isPending} data-testid="button-save-employee">
              {updateEmployee.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Employee Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-[400px] bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-display flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Delete Employee
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm mt-2">
              Are you sure you want to permanently delete this employee and all their medical records?
              <span className="block mt-2 text-white font-semibold">{deleteTarget?.name} (@{deleteTarget?.username})</span>
              <span className="block mt-1 text-xs text-destructive font-medium">This will also delete all their medical records. This cannot be undone.</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 border-white/10" onClick={() => setDeleteTarget(null)} disabled={deleteEmployee.isPending} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button className="flex-1 bg-destructive hover:bg-destructive/90 text-white" onClick={handleConfirmDelete} disabled={deleteEmployee.isPending} data-testid="button-confirm-delete">
              {deleteEmployee.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete Employee"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Employee Table */}
      <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <Table>
          <TableHeader className="bg-white/5 border-b border-white/5">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-white">Employee</TableHead>
              <TableHead className="font-semibold text-white">Threshold</TableHead>
              <TableHead className="font-semibold text-white">Total Spent</TableHead>
              <TableHead className="font-semibold text-white">Status</TableHead>
              <TableHead className="text-right font-semibold text-white">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  No employees found.
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees.map((emp) => {
                const total = emp.totalSpent || 0;
                const deducted = emp.deductedAmount || 0;
                const effectiveSpent = Math.max(0, total - deducted);
                const isOver = effectiveSpent > emp.medicalThreshold;

                return (
                  <TableRow key={emp.id} className="border-white/5 hover:bg-white/[0.02] transition-colors" data-testid={`row-employee-${emp.id}`}>
                    <TableCell>
                      <div className="font-medium text-white">{emp.name}</div>
                      <div className="text-sm text-muted-foreground">@{emp.username}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatCurrency(emp.medicalThreshold)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(effectiveSpent)}</TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isOver ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
                      }`}>
                        {isOver ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isOver ? 'Over Limit' : 'Within Limit'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {/* Edit */}
                        <button
                          onClick={() => openEdit(emp)}
                          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                          title="Edit employee"
                          data-testid={`button-edit-employee-${emp.id}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => setDeleteTarget(emp)}
                          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          title="Delete employee"
                          data-testid={`button-delete-employee-${emp.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* View detail */}
                        <Link href={`/admin/employee/${emp.id}`} className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 transition-colors" data-testid={`link-view-employee-${emp.id}`}>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </AppLayout>
  );
}
