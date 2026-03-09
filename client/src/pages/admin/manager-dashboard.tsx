// Manager Dashboard Page
import LayoutShell from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, CalendarDays, Activity, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface ManagerStats {
    totalRevenue: string;
    totalBookings: number;
    fieldCount: number;
}

export default function ManagerDashboard() {
    const { data: stats, isLoading, error } = useQuery<ManagerStats>({
        queryKey: ["/api/manager/stats"],
    });

    if (isLoading) {
        return (
            <LayoutShell>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </LayoutShell>
        );
    }

    if (error) {
        return (
            <LayoutShell>
                <div className="bg-destructive/10 text-destructive p-4 rounded-lg">
                    Failed to load manager stats.
                </div>
            </LayoutShell>
        );
    }
    if (!stats) return null;

    return (
        <LayoutShell>
            <div className="space-y-8 animate-float-up">
                <h1 className="text-3xl font-display font-bold gold-text">Manager Overview</h1>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="glass-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">My Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">${stats.totalRevenue}</div>
                            <p className="text-xs text-muted-foreground">Earnings from my fields</p>
                        </CardContent>
                    </Card>
                    <Card className="glass-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">My Bookings</CardTitle>
                            <CalendarDays className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalBookings}</div>
                            <p className="text-xs text-muted-foreground">Reservations across fields</p>
                        </CardContent>
                    </Card>
                    <Card className="glass-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Managed Fields</CardTitle>
                            <Activity className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.fieldCount}</div>
                            <p className="text-xs text-muted-foreground">Active pitches under management</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="glass-card">
                    <CardHeader>
                        <CardTitle>Welcome Manager</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">
                            This is your specialized dashboard. From here, you can track the performance of the football fields you own and manage your staff.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </LayoutShell>
    );
}
