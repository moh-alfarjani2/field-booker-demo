import { useQuery } from "@tanstack/react-query";

export interface PublicStats {
    fieldCount: number;
    userCount: number;
}

export function usePublicStats() {
    return useQuery<PublicStats>({
        queryKey: ["/api/stats/public"],
        queryFn: async () => {
            const res = await fetch("/api/stats/public");
            if (!res.ok) throw new Error("Failed to fetch public stats");
            return res.json();
        },
    });
}
