import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { DependantResponse } from "@shared/schema";

export function useDependants(employeeId: number) {
  return useQuery<DependantResponse[]>({
    queryKey: ["/api/employees", employeeId, "dependants"],
    queryFn: () => fetch(`/api/employees/${employeeId}/dependants`).then(r => r.json()),
    enabled: employeeId > 0,
  });
}

export function useUpdateDependant(employeeId: number) {
  return useMutation({
    mutationFn: ({ id, name, relationship }: { id: number; name: string; relationship?: string }) =>
      apiRequest("PATCH", `/api/dependants/${id}`, { name, relationship }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "dependants"] });
    },
  });
}
