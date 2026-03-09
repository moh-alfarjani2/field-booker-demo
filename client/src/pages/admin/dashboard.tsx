import LayoutShell from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, CalendarDays, Activity, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

interface AdminStats {
  totalRevenue: string;
  totalBookings: number;
  totalUsers: number;
  activeFields: number;
  chartData: { name: string; bookings: number }[];
  recentActivity: {
    userName: string;
    userInitials: string;
    fieldName: string;
    amount: string;
    time: string;
  }[];
}

export default function AdminDashboard() {
  const { data: stats, isLoading, error } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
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
          Failed to load stats. Please ensure you have admin privileges.
        </div>
      </LayoutShell>
    );
  }
  if (!stats) return null;

  return (
    <LayoutShell>
      <div className="space-y-8 animate-float-up">
        <h1 className="text-3xl font-display font-bold gold-text">Pro Analytics Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue}</div>
              <p className="text-xs text-muted-foreground">Real-time aggregate</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <CalendarDays className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">Confirmed matches</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Registered community</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Fields</CardTitle>
              <Activity className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeFields}</div>
              <p className="text-xs text-muted-foreground">Ready for booking</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4 glass-card">
            <CardHeader>
              <CardTitle>Weekly Booking Distribution</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted)/0.5)" />
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--primary)/0.05)' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid hsl(var(--border))',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        backgroundColor: 'hsl(var(--background)/0.9)',
                        backdropFilter: 'blur(8px)'
                      }}
                    />
                    <Bar dataKey="bookings" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} className="hover:opacity-80 transition-opacity" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-3 glass-card">
            <CardHeader>
              <CardTitle>Recent Marketplace Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats.recentActivity.map((activity: any, i: number) => (
                  <div key={i} className="flex items-center group">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold mr-4 border border-primary/20 group-hover:scale-105 transition-transform">
                      {activity.userInitials}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        <span className="font-bold">{activity.userName}</span> booked {activity.fieldName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.time), 'MMM d, h:mm a')}
                      </p>
                    </div>
                    <div className="ml-auto font-mono text-primary font-bold">+${activity.amount}</div>
                  </div>
                ))}
                {stats.recentActivity.length === 0 && (
                  <p className="text-sm text-center text-muted-foreground py-10 italic">No recent bookings recorded</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </LayoutShell>
  );
}
