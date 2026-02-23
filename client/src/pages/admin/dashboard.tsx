import { useEmployees, useCreateEmployee } from "@/hooks/use-employees";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Users, Search, AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { data: employees, isLoading } = useEmployees();
  const createEmployee = useCreateEmployee();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    medicalThreshold: "" // store as string in form, parse before send
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEmployee.mutate(
      {
        ...formData,
        medicalThreshold: Math.round(parseFloat(formData.medicalThreshold) * 100), // convert to cents
      },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          setFormData({ name: "", username: "", password: "", medicalThreshold: "" });
        }
      }
    );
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
    return <AppLayout><div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div></AppLayout>;
  }

  return (
    <AppLayout 
      title="Employee Directory" 
      subtitle="Manage staff and monitor medical thresholds across the organization."
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search employees..." 
            className="pl-10 bg-card border-white/10 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-white/10 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-display">Register New Employee</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-black/20 border-white/10" placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="bg-black/20 border-white/10" placeholder="jdoe" />
              </div>
              <div className="space-y-2">
                <Label>Initial Password</Label>
                <Input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="bg-black/20 border-white/10" />
                <p className="text-xs text-muted-foreground">User will be required to change this upon first login.</p>
              </div>
              <div className="space-y-2">
                <Label>Medical Threshold (SLL)</Label>
                <Input required type="number" step="1" min="0" value={formData.medicalThreshold} onChange={e => setFormData({...formData, medicalThreshold: e.target.value})} className="bg-black/20 border-white/10" placeholder="1000000" />
              </div>
              <Button type="submit" className="w-full mt-2" disabled={createEmployee.isPending}>
                {createEmployee.isPending ? "Creating..." : "Create Employee"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <Table>
          <TableHeader className="bg-white/5 border-b border-white/5">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-white">Employee</TableHead>
              <TableHead className="font-semibold text-white">Threshold</TableHead>
              <TableHead className="font-semibold text-white">Total Spent</TableHead>
              <TableHead className="font-semibold text-white">Status</TableHead>
              <TableHead className="text-right"></TableHead>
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
                const isOver = total > emp.medicalThreshold;
                
                return (
                  <TableRow key={emp.id} className="border-white/5 hover:bg-white/[0.02] transition-colors group">
                    <TableCell>
                      <div className="font-medium text-white">{emp.name}</div>
                      <div className="text-sm text-muted-foreground">@{emp.username}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatCurrency(emp.medicalThreshold)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(total)}</TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isOver ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
                      }`}>
                        {isOver ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isOver ? 'Over Limit' : 'Within Limit'}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/admin/employee/${emp.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </Link>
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
