import { useParams, Link } from "wouter";
import { useEmployee } from "@/hooks/use-employees";
import { useMedicalRecords, useCreateMedicalRecord } from "@/hooks/use-medical-records";
import { AppLayout } from "@/components/layout/app-layout";
import { ThresholdCard } from "@/components/ui/threshold-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Calendar, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const employeeId = parseInt(id, 10);
  
  const { data: employee, isLoading: isEmpLoading } = useEmployee(employeeId);
  const { data: records, isLoading: isRecLoading } = useMedicalRecords(employeeId);
  const createRecord = useCreateMedicalRecord(employeeId);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ description: "", amount: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRecord.mutate(
      {
        description: formData.description,
        amount: Math.round(parseFloat(formData.amount) * 100),
      },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          setFormData({ description: "", amount: "" });
        }
      }
    );
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-SL', { style: 'currency', currency: 'SLE', currencyDisplay: 'code' }).format(cents / 100).replace('SLE', 'SLL');
  };

  if (isEmpLoading || isRecLoading) {
    return <AppLayout><div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppLayout>;
  }

  if (!employee) return <AppLayout title="Not Found" />;

  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/admin" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Directory
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-display font-bold text-white tracking-tight">{employee.name}</h2>
            <p className="text-muted-foreground mt-1">@{employee.username}</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
              <DialogHeader>
                <DialogTitle className="text-xl font-display">Log Medical Visit</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Description / Reason</Label>
                  <Input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="bg-black/20 border-white/10" placeholder="General Checkup" />
                </div>
                <div className="space-y-2">
                  <Label>Cost (SLL)</Label>
                  <Input required type="number" step="1" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="bg-black/20 border-white/10" placeholder="150000" />
                </div>
                <Button type="submit" className="w-full mt-2" disabled={createRecord.isPending}>
                  {createRecord.isPending ? "Saving..." : "Save Record"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <ThresholdCard 
            totalSpent={employee.totalSpent || 0} 
            threshold={employee.medicalThreshold} 
          />
        </div>
        
        <div className="lg:col-span-2">
          <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
            <div className="p-6 border-b border-white/5 bg-white/[0.02]">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Visitation History
              </h3>
            </div>
            <Table>
              <TableHeader className="bg-transparent">
                <TableRow className="hover:bg-transparent border-white/5">
                  <TableHead className="font-semibold text-white w-32">Date</TableHead>
                  <TableHead className="font-semibold text-white">Description</TableHead>
                  <TableHead className="font-semibold text-white text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!records || records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-12 text-muted-foreground border-white/5">
                      No medical records logged yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => (
                    <TableRow key={record.id} className="border-white/5 hover:bg-white/[0.02]">
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(record.visitDate), 'MMM d, yyyy')}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-white">{record.description}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(record.amount)}</TableCell>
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
