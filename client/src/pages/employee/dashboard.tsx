import { useAuth } from "@/hooks/use-auth";
import { useMedicalRecords } from "@/hooks/use-medical-records";
import { useSalaryDeductions } from "@/hooks/use-salary-deductions";
import { AppLayout } from "@/components/layout/app-layout";
import { ThresholdCard } from "@/components/ui/threshold-card";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, FileText, Loader2, MinusCircle } from "lucide-react";
import { format } from "date-fns";
import { Redirect } from "wouter";

export default function EmployeeDashboard() {
  const { user, isLoading: authLoading } = useAuth();

  const { data: records, isLoading: recordsLoading } = useMedicalRecords(user?.id || 0);
  const { data: deductions, isLoading: deductionsLoading } = useSalaryDeductions(user?.id || 0);

  if (authLoading) {
    return <AppLayout><div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppLayout>;
  }

  if (!user) return <Redirect to="/" />;

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-SL', { style: 'currency', currency: 'SLE', currencyDisplay: 'code' }).format(cents / 100).replace('SLE', 'SLL');
  };

  const formatMonth = (yyyyMm: string) => {
    const [year, month] = yyyyMm.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return format(date, 'MMMM yyyy');
  };

  return (
    <AppLayout
      title="My Portal"
      subtitle="View your medical allowance status and visitation history."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1">
          <ThresholdCard
            totalSpent={user.totalSpent || 0}
            threshold={user.medicalThreshold}
            deductedAmount={user.deductedAmount || 0}
          />
        </div>

        <div className="lg:col-span-2">
          <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
            <div className="p-6 border-b border-white/5 bg-white/[0.02]">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                My Visitation History
              </h3>
            </div>

            {recordsLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : (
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
                        You have no recorded medical visits.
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
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      </div>

      {/* Salary Deductions Section */}
      <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl" data-testid="card-salary-deductions">
        <div className="p-6 border-b border-white/5 bg-white/[0.02]">
          <h3 className="font-display font-semibold text-lg flex items-center gap-2">
            <MinusCircle className="w-5 h-5 text-amber-400" />
            Salary Deductions
            {deductions && deductions.length > 0 && (
              <span className="ml-auto text-xs font-normal text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
                {deductions.length} record{deductions.length !== 1 ? 's' : ''}
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Amounts deducted from your monthly salary to cover excess medical allowance.
          </p>
        </div>

        {deductionsLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <Table>
            <TableHeader className="bg-transparent">
              <TableRow className="hover:bg-transparent border-white/5">
                <TableHead className="font-semibold text-white w-44">Month</TableHead>
                <TableHead className="font-semibold text-white">Note</TableHead>
                <TableHead className="font-semibold text-white text-right">Amount Deducted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!deductions || deductions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-muted-foreground border-white/5">
                    No salary deductions have been recorded.
                  </TableCell>
                </TableRow>
              ) : (
                deductions.map((d) => (
                  <TableRow key={d.id} className="border-white/5 hover:bg-white/[0.02]" data-testid={`row-deduction-${d.id}`}>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-white font-medium">{formatMonth(d.deductionMonth)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {d.note || <span className="italic text-white/30">No note</span>}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-amber-400" data-testid={`text-deduction-amount-${d.id}`}>
                      {formatCurrency(d.amount)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}

        {deductions && deductions.length > 0 && (
          <div className="px-6 py-4 border-t border-white/5 bg-white/[0.02] flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total deducted from salary</span>
            <span className="font-semibold text-amber-400 text-lg" data-testid="text-total-deducted">
              {formatCurrency(deductions.reduce((sum, d) => sum + d.amount, 0))}
            </span>
          </div>
        )}
      </Card>
    </AppLayout>
  );
}
