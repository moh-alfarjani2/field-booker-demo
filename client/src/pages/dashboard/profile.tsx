import LayoutShell from "@/components/layout-shell";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, User as UserIcon, Mail, Phone, Settings, Loader2 } from "lucide-react";
import TransactionHistory from "@/components/TransactionHistory";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: ""
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || ""
            });
        }
    }, [user]);

    const updateProfileMutation = useMutation({
        mutationFn: async (data: typeof formData) => {
            const res = await fetch("/api/user", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || Array.isArray(error) ? error[0].message : "Failed to update profile");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            setIsEditing(false);
            toast({ title: "Profile Updated", description: "Your personal information has been saved." });
        },
        onError: (e: any) => {
            toast({ title: "Error", description: e.message, variant: "destructive" });
        }
    });

    const [topupAmount, setTopupAmount] = useState("");
    const topupMutation = useMutation({
        mutationFn: async (amount: string) => {
            const res = await fetch("/api/wallet/topup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount })
            });
            if (!res.ok) throw new Error("Top-up failed");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
            toast({ title: "Funds Added", description: "Your wallet has been topped up successfully." });
            setTopupAmount("");
        },
        onError: (e: any) => {
            toast({ title: "Error", description: e.message, variant: "destructive" });
        }
    });

    const handleLogout = () => {
        logout.mutate();
    };

    return (
        <LayoutShell>
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-display font-bold">Account Profile</h1>
                    <p className="text-muted-foreground">Manage your personal information and wallet balance.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Sidebar / Summary */}
                    <Card className="md:col-span-1">
                        <CardContent className="pt-6">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <Avatar className="h-24 w-24">
                                    <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                                        {user?.name?.[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h2 className="text-xl font-bold">{user?.name}</h2>
                                    <p className="text-sm text-muted-foreground capitalize">{user?.role} Account</p>
                                </div>
                                <div className="w-full pt-4 border-t">
                                    <div className="flex items-center justify-between text-sm mb-1">
                                        <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider text-[10px]">Wallet Balance</span>
                                    </div>
                                    <div className="flex items-center justify-center p-3 bg-primary/5 rounded-xl border border-primary/10">
                                        <Wallet className="h-5 w-5 mr-2 text-primary" />
                                        <span className="text-2xl font-bold text-primary">${user?.walletBalance}</span>
                                    </div>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button className="w-full mt-3" variant="outline" size="sm">Add Funds</Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Top-up Wallet</DialogTitle>
                                                <DialogDescription>Enter the amount you wish to add to your wallet balance.</DialogDescription>
                                            </DialogHeader>
                                            <div className="py-4">
                                                <Label htmlFor="amount">Amount ($)</Label>
                                                <Input
                                                    id="amount"
                                                    type="number"
                                                    placeholder="50.00"
                                                    value={topupAmount}
                                                    onChange={(e) => setTopupAmount(e.target.value)}
                                                />
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    onClick={() => topupMutation.mutate(topupAmount)}
                                                    disabled={topupMutation.isPending || !topupAmount}
                                                >
                                                    {topupMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Top-up"}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Main Info */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Details</CardTitle>
                                <CardDescription>Update your contact information.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="username">Username (Unique)</Label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input id="username" value={user?.username} disabled className="pl-9 bg-muted/50" />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="phone"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            disabled={!isEditing}
                                            className="pl-9"
                                            placeholder="Not provided"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-2">
                                    {!isEditing ? (
                                        <Button onClick={() => setIsEditing(true)} className="flex-1">Edit Profile</Button>
                                    ) : (
                                        <>
                                            <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">Cancel</Button>
                                            <Button
                                                onClick={() => updateProfileMutation.mutate(formData)}
                                                disabled={updateProfileMutation.isPending}
                                                className="flex-1"
                                            >
                                                {updateProfileMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Settings</CardTitle>
                                <CardDescription>Notification and privacy preferences.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="outline" className="w-full justify-start">
                                    <Settings className="mr-2 h-4 w-4" /> Change Password
                                </Button>
                                <Button variant="outline" onClick={handleLogout} className="w-full justify-start text-destructive hover:bg-destructive/10 mt-2">
                                    <Settings className="mr-2 h-4 w-4" /> Sign Out
                                </Button>
                            </CardContent>
                        </Card>

                        <TransactionHistory />
                    </div>
                </div>
            </div>
        </LayoutShell>
    );
}
