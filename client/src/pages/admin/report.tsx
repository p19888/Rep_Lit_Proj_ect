import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, FileBarChart, AlertTriangle, CheckCircle2, MinusCircle, Loader2, Download, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

interface ReportEntry {
  id: number;
  name: string;
  username: string;
  email: string | null;
  medicalThreshold: number;
  totalSpent: number;
  effectiveSpent: number;
  excess: number;
  deductedAmount: number;
  totalDeducted: number;
  salaryDeducted: boolean;
  thresholdReached: boolean;
}

export default function AdminReport() {
  const { data: report, isLoading } = useQuery<ReportEntry[]>({
    queryKey: ["/api/admin/report"],
    queryFn: async () => {
      const res = await fetch("/api/admin/report", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch report");
      return res.json();
    },
  });

  const [search, setSearch] = useState("");

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-SL", { style: "currency", currency: "SLE", currencyDisplay: "code" })
      .format(cents / 100)
      .replace("SLE", "SLL");
  };

  const filteredReport =
    report?.filter(
      (e) =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.username.toLowerCase().includes(search.toLowerCase())
    ) || [];

  const totalEmployees = filteredReport.length;
  const overThreshold = filteredReport.filter((e) => e.thresholdReached).length;
  const deducted = filteredReport.filter((e) => e.salaryDeducted).length;

  const handleExportCSV = () => {
    if (!filteredReport.length) return;
    const headers = ["Employee Name", "Username", "Email", "Medical Threshold (SLL)", "Total Spent (SLL)", "Effective Spent (SLL)", "Excess (SLL)", "Salary Deducted", "Deduction Amount (SLL)"];
    const rows = filteredReport.map((e) => [
      e.name,
      e.username,
      e.email || "N/A",
      (e.medicalThreshold / 100).toFixed(2),
      (e.totalSpent / 100).toFixed(2),
      (e.effectiveSpent / 100).toFixed(2),
      (e.excess / 100).toFixed(2),
      e.salaryDeducted ? "Yes" : "No",
      (e.totalDeducted / 100).toFixed(2),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medical-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Medical Utilization Report"
      subtitle="Overview of employee medical spending, threshold status, and salary deductions."
    >
      <Link href="/admin" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition-colors mb-6" data-testid="link-back-dashboard">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-5" data-testid="card-total-employees">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(10,180,230,0.1)" }}>
              <FileBarChart className="w-5 h-5" style={{ color: "#0ab4e6" }} />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Total Employees</p>
              <p className="text-2xl font-black text-white">{totalEmployees}</p>
            </div>
          </div>
        </Card>
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-5" data-testid="card-over-threshold">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)" }}>
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Over Threshold</p>
              <p className="text-2xl font-black text-white">{overThreshold}</p>
            </div>
          </div>
        </Card>
        <Card className="border-white/5 bg-card/50 backdrop-blur-sm p-5" data-testid="card-salary-deducted">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(245,158,11,0.1)" }}>
              <MinusCircle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Salary Deducted</p>
              <p className="text-2xl font-black text-white">{deducted}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search employees..."
            className="pl-10 bg-card border-white/10 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-report-search"
          />
        </div>
        <Button
          variant="outline"
          className="border-white/10 text-muted-foreground hover:text-white"
          onClick={handleExportCSV}
          disabled={!filteredReport.length}
          data-testid="button-export-csv"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card className="border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-white/5 border-b border-white/5">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-semibold text-white">Employee</TableHead>
                <TableHead className="font-semibold text-white">Email</TableHead>
                <TableHead className="font-semibold text-white text-right">Threshold</TableHead>
                <TableHead className="font-semibold text-white text-right">Total Spent</TableHead>
                <TableHead className="font-semibold text-white text-right">Excess</TableHead>
                <TableHead className="font-semibold text-white text-center">Threshold Status</TableHead>
                <TableHead className="font-semibold text-white text-center">Salary Deducted</TableHead>
                <TableHead className="font-semibold text-white text-right">Deduction Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReport.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <FileBarChart className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    No data available.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReport.map((entry) => (
                  <TableRow key={entry.id} className="border-white/5 hover:bg-white/[0.02] transition-colors" data-testid={`row-report-${entry.id}`}>
                    <TableCell>
                      <div className="font-medium text-white">{entry.name}</div>
                      <div className="text-sm text-muted-foreground">@{entry.username}</div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{entry.email || "Not set"}</span>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{formatCurrency(entry.medicalThreshold)}</TableCell>
                    <TableCell className="text-right font-medium text-white">{formatCurrency(entry.totalSpent)}</TableCell>
                    <TableCell className="text-right">
                      {entry.excess > 0 ? (
                        <span className="text-destructive font-semibold">{formatCurrency(entry.excess)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          entry.thresholdReached ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"
                        }`}
                      >
                        {entry.thresholdReached ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        {entry.thresholdReached ? "Reached" : "Within Limit"}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {entry.salaryDeducted ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400">
                          <MinusCircle className="w-3.5 h-3.5" />
                          Yes
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">No</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.totalDeducted > 0 ? (
                        <span className="text-amber-400 font-semibold">{formatCurrency(entry.totalDeducted)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </AppLayout>
  );
}
