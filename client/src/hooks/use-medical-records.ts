import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type MedicalRecordResponse } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useMedicalRecords(employeeId: number) {
  const url = buildUrl(api.medicalRecords.listByEmployee.path, { employeeId });
  return useQuery<MedicalRecordResponse[]>({
    queryKey: [api.medicalRecords.listByEmployee.path, employeeId],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch medical records");
      return api.medicalRecords.listByEmployee.responses[200].parse(await res.json());
    },
    enabled: !!employeeId,
  });
}

export function useDeleteMedicalRecord(employeeId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (recordId: number) => {
      const res = await fetch(`/api/medical-records/${recordId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error("Failed to delete record");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicalRecords.listByEmployee.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.get.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      toast({ title: "Record Deleted", description: "The medical record has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete record.", variant: "destructive" });
    }
  });
}

export function useUpdateMedicalRecord(employeeId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { description?: string; amount?: number; visitDate?: string; dependantId?: number | null } }) => {
      const res = await fetch(`/api/medical-records/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to update record');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicalRecords.listByEmployee.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.get.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      toast({ title: 'Record Updated', description: 'Medical record has been updated.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update record.', variant: 'destructive' });
    },
  });
}

export function useCreateMedicalRecord(employeeId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const url = buildUrl(api.medicalRecords.create.path, { employeeId });

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.medicalRecords.create.input> & { dependantId?: number | null }) => {
      const res = await fetch(url, {
        method: api.medicalRecords.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.medicalRecords.create.responses[400].parse(await res.json());
          throw new Error(err.message || "Validation failed");
        }
        throw new Error("Failed to create medical record");
      }
      return api.medicalRecords.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate both the records list and the employee details (to update total spent)
      queryClient.invalidateQueries({ queryKey: [api.medicalRecords.listByEmployee.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.get.path, employeeId] });
      queryClient.invalidateQueries({ queryKey: [api.employees.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] }); // In case it's own record
      toast({ title: "Record Added", description: "Medical record has been logged." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}
