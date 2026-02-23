import { useQuery } from "@tanstack/react-query";

export type SalaryDeductionItem = {
  id: number;
  employeeId: number;
  amount: number;
  deductionMonth: string;
  note: string | null;
  createdAt: string;
};

export function useSalaryDeductions(employeeId: number) {
  return useQuery<SalaryDeductionItem[]>({
    queryKey: ['/api/employees/deductions', employeeId],
    queryFn: async () => {
      const res = await fetch(`/api/employees/${employeeId}/deductions`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch deductions');
      return res.json();
    },
    enabled: !!employeeId,
  });
}
