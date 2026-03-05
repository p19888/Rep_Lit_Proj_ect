import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type UserResponse } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useEmployees() {
  return useQuery<UserResponse[]>({
    queryKey: [api.employees.list.path],
    queryFn: async () => {
      const res = await fetch(api.employees.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch employees");
      return api.employees.list.responses[200].parse(await res.json());
    },
  });
}

export function useEmployee(id: number) {
  const url = buildUrl(api.employees.get.path, { id });
  return useQuery<UserResponse>({
    queryKey: [api.employees.get.path, id],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Employee not found");
        throw new Error("Failed to fetch employee");
      }
      return api.employees.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useRecordDeduction(employeeId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ amount, deductionMonth, note }: { amount: number; deductionMonth: string; note?: string }) => {
      const url = buildUrl(api.employees.recordDeduction.path, { id: employeeId });
      const res = await fetch(url, {
        method: api.employees.recordDeduction.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, deductionMonth, note }),
        credentials: 'include',
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Failed to record deduction');
      return body as UserResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.employees.get.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/employees/deductions', employeeId] });
      toast({ title: 'Deduction Recorded', description: 'Salary deduction has been logged. Excess allowance cleared.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { name?: string; username?: string; medicalThreshold?: number; email?: string | null } }) => {
      const url = buildUrl(api.employees.update.path, { id });
      const res = await fetch(url, {
        method: api.employees.update.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Failed to update employee');
      return body as UserResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      toast({ title: 'Employee Updated', description: 'Employee details have been saved.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.employees.delete.path, { id });
      const res = await fetch(url, { method: api.employees.delete.method, credentials: 'include' });
      if (!res.ok) throw new Error('Failed to delete employee');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      toast({ title: 'Employee Removed', description: 'The employee and all their records have been deleted.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.employees.create.input>) => {
      const res = await fetch(api.employees.create.path, {
        method: api.employees.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.employees.create.responses[400].parse(await res.json());
          throw new Error(err.message || "Validation failed");
        }
        throw new Error("Failed to create employee");
      }
      return api.employees.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      toast({ title: "Success", description: "Employee created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}
