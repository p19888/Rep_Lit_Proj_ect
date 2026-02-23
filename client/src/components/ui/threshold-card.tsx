import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Activity, AlertTriangle, CheckCircle2 } from "lucide-react";

interface ThresholdCardProps {
  totalSpent: number;
  threshold: number;
  deductedAmount?: number;
}

export function ThresholdCard({ totalSpent, threshold, deductedAmount = 0 }: ThresholdCardProps) {
  const effectiveSpent = Math.max(0, totalSpent - deductedAmount);
  const isOver = effectiveSpent > threshold;
  const percentage = Math.min((effectiveSpent / (threshold || 1)) * 100, 100);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SL', {
      style: 'currency',
      currency: 'SLE',
      currencyDisplay: 'code'
    }).format(amount / 100).replace('SLE', 'SLL');
  };

  return (
    <Card className="p-6 relative overflow-hidden group">
      <div className={`absolute -right-20 -top-20 w-40 h-40 blur-3xl opacity-20 rounded-full transition-colors duration-500 ${isOver ? 'bg-destructive' : 'bg-success'}`} />

      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-lg font-medium text-muted-foreground flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Medical Allowance
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-display font-bold text-white tracking-tight">
              {formatCurrency(effectiveSpent)}
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              / {formatCurrency(threshold)}
            </span>
          </div>
          {deductedAmount > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Gross spent: {formatCurrency(totalSpent)} &mdash; deducted: {formatCurrency(deductedAmount)}
            </p>
          )}
        </div>

        <div className={`px-4 py-2 rounded-full flex items-center gap-2 border shadow-lg ${
          isOver
            ? 'bg-destructive/10 border-destructive/20 text-destructive shadow-destructive/10'
            : 'bg-success/10 border-success/20 text-success shadow-success/10'
        }`}>
          {isOver ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span className="font-semibold text-sm tracking-wide">
            {isOver ? 'OVER THRESHOLD' : 'WITHIN LIMITS'}
          </span>
        </div>
      </div>

      <div className="space-y-2 relative z-10">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-muted-foreground">Usage</span>
          <span className="font-medium text-white">{percentage.toFixed(1)}%</span>
        </div>
        <Progress
          value={percentage}
          className="h-3 bg-white/5"
          indicatorClassName={isOver ? 'bg-destructive' : 'bg-success'}
        />

        <div className="pt-4 space-y-2 border-t border-white/5 mt-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Medical Threshold</span>
            <span className="font-semibold text-white">{formatCurrency(threshold)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total Spent</span>
            <span className="font-medium text-white">{formatCurrency(effectiveSpent)}</span>
          </div>
          {deductedAmount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Salary Deducted</span>
              <span className="font-medium text-amber-400">−{formatCurrency(deductedAmount)}</span>
            </div>
          )}
          {isOver ? (
            <div className="flex justify-between text-sm pt-1 border-t border-destructive/20">
              <span className="text-destructive font-semibold">Exceeded By</span>
              <span className="font-bold text-destructive">{formatCurrency(effectiveSpent - threshold)}</span>
            </div>
          ) : (
            <div className="flex justify-between text-sm pt-1 border-t border-white/5">
              <span className="text-muted-foreground">Remaining</span>
              <span className="font-semibold text-success">{formatCurrency(threshold - effectiveSpent)}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
