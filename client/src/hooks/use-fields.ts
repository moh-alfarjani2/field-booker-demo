import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InsertField, type Field } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useFields() {
  return useQuery<Field[]>({
    queryKey: ["/api/fields"],
    queryFn: async () => {
      const res = await fetch("/api/fields");
      if (!res.ok) throw new Error("Failed to fetch fields");
      return res.json();
    },
  });
}

export function useField(id: number) {
  return useQuery<Field>({
    queryKey: [`/api/fields/${id}`],
    enabled: !!id,
    queryFn: async () => {
      const res = await fetch(`/api/fields/${id}`);
      if (!res.ok) throw new Error("Failed to fetch field");
      return res.json();
    },
  });
}

export function useCreateField() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (field: InsertField) => {
      const res = await fetch("/api/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(field),
      });
      if (!res.ok) throw new Error("Failed to create field");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      toast({ title: "Field created", description: "New field has been added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
