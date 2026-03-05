import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Printer, Calendar, CalendarRange, FileText, User, Users, MinusCircle } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { format } from "date-fns";

interface EmployeeReportData {
  employee: {
    name: string;
    username: string;
    email: string | null;
    medicalThreshold: number;
  };
  records: Array<{
    id: number;
    visitDate: string;
    description: string;
    amount: number;
    dependantId: number | null;
    forName: string;
  }>;
  totalSpent: number;
  totalDeducted: number;
  deductions: Array<{
    id: number;
    deductionMonth: string;
    amount: number;
    note: string | null;
  }>;
}

export default function EmployeeReport() {
  const { user, isLoading: authLoading } = useAuth();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const queryParams = fromDate && toDate ? `?from=${fromDate}&to=${toDate}` : "";

  const { data, isLoading } = useQuery<EmployeeReportData>({
    queryKey: ["/api/employee/report", fromDate, toDate],
    queryFn: async () => {
      const res = await fetch(`/api/employee/report${queryParams}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch report");
      return res.json();
    },
    enabled: !!user && user.role === "employee",
  });

  if (authLoading || isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!user) return <Redirect to="/" />;

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-SL", { style: "currency", currency: "SLE", currencyDisplay: "code" })
      .format(cents / 100)
      .replace("SLE", "SLL");
  };

  const formatMonth = (yyyyMm: string) => {
    const [year, month] = yyyyMm.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return format(date, 'MMMM yyyy');
  };

  const periodLabel = fromDate && toDate
    ? `${new Date(fromDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} — ${new Date(toDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
    : "All Time";

  const clearPeriod = () => { setFromDate(""); setToDate(""); };

  const emp = data?.employee;
  const records = data?.records || [];
  const deductions = data?.deductions || [];
  const totalSpent = data?.totalSpent || 0;
  const totalDeducted = data?.totalDeducted || 0;
  const threshold = emp?.medicalThreshold || 0;
  const effectiveSpent = Math.max(0, totalSpent - totalDeducted);
  const excess = Math.max(0, effectiveSpent - threshold);

  const handlePrintPDF = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>My Medical Report - ${emp?.name || "Employee"}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #111; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        h2 { font-size: 14px; color: #666; margin-bottom: 5px; font-weight: normal; }
        .header { border-bottom: 2px solid #0ab4e6; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { color: #0a3d62; }
        .period { font-size: 13px; color: #555; }
        .emp-info { margin-bottom: 20px; font-size: 13px; color: #444; }
        .emp-info span { font-weight: 600; color: #111; }
        .summary { display: flex; gap: 30px; margin-bottom: 25px; padding: 15px; background: #f8f8f8; border-radius: 6px; }
        .summary-item { text-align: center; }
        .summary-value { font-size: 20px; font-weight: bold; }
        .summary-label { font-size: 11px; color: #666; text-transform: uppercase; }
        .section-title { font-size: 14px; font-weight: 600; margin: 20px 0 10px; color: #0a3d62; border-bottom: 1px solid #eee; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 20px; }
        th { background: #f4f4f4; font-weight: 600; text-align: left; padding: 8px; border-bottom: 2px solid #ddd; }
        td { padding: 8px; border-bottom: 1px solid #eee; }
        .text-right { text-align: right; }
        .over { color: #c0392b; font-weight: 600; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
        @media print { body { padding: 15px; } }
      </style></head><body>
      <div class="header">
        <h1>SECURIPORT (SL) LIMITED</h1>
        <h2>Employee Medical Report</h2>
        <div class="period">Period: ${periodLabel} &nbsp; | &nbsp; Generated: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
      </div>
      <div class="emp-info">
        Employee: <span>${emp?.name || ''}</span> &nbsp;|&nbsp; 
        Username: <span>@${emp?.username || ''}</span> &nbsp;|&nbsp;
        Email: <span>${emp?.email || 'N/A'}</span>
      </div>
      <div class="summary">
        <div class="summary-item"><div class="summary-value">${formatCurrency(threshold)}</div><div class="summary-label">Threshold</div></div>
        <div class="summary-item"><div class="summary-value">${formatCurrency(totalSpent)}</div><div class="summary-label">Total Spent</div></div>
        <div class="summary-item"><div class="summary-value ${excess > 0 ? 'over' : ''}">${formatCurrency(excess)}</div><div class="summary-label">Excess</div></div>
        <div class="summary-item"><div class="summary-value">${formatCurrency(totalDeducted)}</div><div class="summary-label">Deducted</div></div>
      </div>
      <div class="section-title">Medical Visit Records</div>
      <table>
        <thead><tr><th>Date</th><th>For</th><th>Description</th><th class="text-right">Amount</th></tr></thead>
        <tbody>${records.length === 0 ? '<tr><td colspan="4" style="text-align:center;color:#999;padding:20px">No records found</td></tr>' : records.map(r => `
          <tr>
            <td>${format(new Date(r.visitDate), 'dd MMM yyyy')}</td>
            <td>${r.forName}</td>
            <td>${r.description}</td>
            <td class="text-right">${formatCurrency(r.amount)}</td>
          </tr>`).join('')}
          ${records.length > 0 ? `<tr style="border-top:2px solid #ddd"><td colspan="3" style="text-align:right;font-weight:600">Total</td><td class="text-right" style="font-weight:600">${formatCurrency(totalSpent)}</td></tr>` : ''}
        </tbody>
      </table>
      ${deductions.length > 0 ? `
        <div class="section-title">Salary Deductions</div>
        <table>
          <thead><tr><th>Month</th><th>Note</th><th class="text-right">Amount</th></tr></thead>
          <tbody>${deductions.map(d => `
            <tr>
              <td>${formatMonth(d.deductionMonth)}</td>
              <td>${d.note || '—'}</td>
              <td class="text-right">${formatCurrency(d.amount)}</td>
            </tr>`).join('')}
            <tr style="border-top:2px solid #ddd"><td colspan="2" style="text-align:right;font-weight:600">Total Deducted</td><td class="text-right" style="font-weight:600">${formatCurrency(totalDeducted)}</td></tr>
          </tbody>
        </table>
      ` : ''}
      <div class="footer">© ${new Date().getFullYear()} Securiport (SL) Limited — Confidential</div>
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  };

  return (
    <AppLayout
      title="My Medical Report"
      subtitle="View your medical records, deductions, and export as PDF."
    >
      <Link href="/employee" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition-colors mb-6" data-testid="link-back-dashboard">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-5 mb-6" data-testid="card-period-filter">
        <div className="flex items-center gap-2 mb-3">
          <CalendarRange className="w-4 h-4" style={{ color: "#0ab4e6" }} />
          <span className="text-sm font-semibold text-white">Report Period</span>
          {(fromDate || toDate) && (
            <button onClick={clearPeriod} className="ml-auto text-xs text-muted-foreground hover:text-white transition-colors" data-testid="button-clear-period">
              Clear filter
            </button>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-muted-foreground">From</Label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              min="2012-01-01"
              max={toDate || new Date().toISOString().split('T')[0]}
              className="bg-black/20 border-white/10"
              data-testid="input-from-date"
            />
          </div>
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-muted-foreground">To</Label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              min={fromDate || "2012-01-01"}
              max={new Date().toISOString().split('T')[0]}
              className="bg-black/20 border-white/10"
              data-testid="input-to-date"
            />
          </div>
          <Button
            variant="outline"
            className="border-white/10 text-muted-foreground"
            onClick={handlePrintPDF}
            data-testid="button-print-pdf"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print / PDF
          </Button>
        </div>
        <div className="mt-2 text-sm text-muted-foreground" data-testid="text-period-label">{periodLabel}</div>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-4" data-testid="card-threshold">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Threshold</p>
          <p className="text-xl font-black text-white mt-1">{formatCurrency(threshold)}</p>
        </Card>
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-4" data-testid="card-total-spent">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Total Spent</p>
          <p className="text-xl font-black text-white mt-1">{formatCurrency(totalSpent)}</p>
        </Card>
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-4" data-testid="card-excess">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Excess</p>
          <p className={`text-xl font-black mt-1 ${excess > 0 ? 'text-destructive' : 'text-white'}`}>{formatCurrency(excess)}</p>
        </Card>
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-4" data-testid="card-deducted">
          <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Deducted</p>
          <p className="text-xl font-black text-amber-400 mt-1">{formatCurrency(totalDeducted)}</p>
        </Card>
      </div>

      <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl mb-8">
        <div className="p-5 border-b border-white/5 bg-white/[0.02]">
          <h3 className="font-display font-semibold text-sm flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Medical Visit Records
            <span className="ml-auto text-xs font-normal text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
              {records.length} record{records.length !== 1 ? 's' : ''}
            </span>
          </h3>
        </div>
        <Table>
          <TableHeader className="bg-transparent">
            <TableRow className="hover:bg-transparent border-white/5">
              <TableHead className="font-semibold text-white w-32">Date</TableHead>
              <TableHead className="font-semibold text-white">For</TableHead>
              <TableHead className="font-semibold text-white">Description</TableHead>
              <TableHead className="font-semibold text-white text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-muted-foreground border-white/5">
                  No medical records found for this period.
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
                  <TableCell>
                    {record.dependantId ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
                        <Users className="w-3 h-3" />
                        {record.forName}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10 font-medium">
                        <User className="w-3 h-3" />
                        Me
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-medium text-white">{record.description}</TableCell>
                  <TableCell className="text-right font-semibold">{formatCurrency(record.amount)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {deductions.length > 0 && (
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
          <div className="p-5 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-display font-semibold text-sm flex items-center gap-2">
              <MinusCircle className="w-4 h-4 text-amber-400" />
              Salary Deductions
              <span className="ml-auto text-xs font-normal text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
                {deductions.length} record{deductions.length !== 1 ? 's' : ''}
              </span>
            </h3>
          </div>
          <Table>
            <TableHeader className="bg-transparent">
              <TableRow className="hover:bg-transparent border-white/5">
                <TableHead className="font-semibold text-white w-44">Month</TableHead>
                <TableHead className="font-semibold text-white">Note</TableHead>
                <TableHead className="font-semibold text-white text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deductions.map((d) => (
                <TableRow key={d.id} className="border-white/5 hover:bg-white/[0.02]" data-testid={`row-deduction-${d.id}`}>
                  <TableCell className="text-white font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      {formatMonth(d.deductionMonth)}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {d.note || <span className="italic text-white/30">No note</span>}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-amber-400">
                    {formatCurrency(d.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-5 py-3 border-t border-white/5 bg-white/[0.02] flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total deducted</span>
            <span className="font-semibold text-amber-400">{formatCurrency(totalDeducted)}</span>
          </div>
        </Card>
      )}
    </AppLayout>
  );
}
