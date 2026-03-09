import { useQuery, useMutation } from "@tanstack/react-query";
import { Promotion, insertPromotionSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
    DialogFooter,
    DialogBody,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Power, PowerOff } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import LayoutShell from "@/components/layout-shell";

export default function AdminPromotions() {
    const { toast } = useToast();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;
    const { data: promotions, isLoading } = useQuery<Promotion[]>({
        queryKey: ["/api/admin/promotions"],
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await apiRequest("POST", "/api/admin/promotions", data);
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
            toast({ title: "Success", description: "Promotion created successfully" });
        },
    });

    const toggleMutation = useMutation({
        mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
            const res = await apiRequest("PATCH", `/api/admin/promotions/${id}`, { isActive });
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
            toast({ title: "Updated", description: "Promotion status updated" });
        },
    });

    const form = useForm({
        resolver: zodResolver(insertPromotionSchema),
        defaultValues: {
            code: "",
            discountType: "percentage",
            discountValue: "10.00",
            validFrom: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
            validUntil: format(new Date(Date.now() + 7 * 86400000), "yyyy-MM-dd'T'HH:mm"),
            isActive: true,
            usageLimit: 100,
        },
    });

    const onSubmit = (data: any) => {
        createMutation.mutate(data);
    };

    if (isLoading) {
        return (
            <LayoutShell>
                <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </LayoutShell>
        );
    }

    return (
        <LayoutShell>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Promotions</h1>
                        <p className="text-muted-foreground">Manage discount codes and offers.</p>
                    </div>

                    <Dialog>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Promotion
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Promotion</DialogTitle>
                                <DialogDescription>
                                    Configure the new promotion details here.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogBody>
                                <Form {...form}>
                                    <form id="promo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name="code"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Promo Code</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="SUMMER50" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="discountType"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Type</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select type" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="percentage">Percentage</SelectItem>
                                                                <SelectItem value="fixed">Fixed Amount</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="discountValue"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Value</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" step="0.01" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="validFrom"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Starts</FormLabel>
                                                        <FormControl>
                                                            <Input type="datetime-local" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="validUntil"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Ends</FormLabel>
                                                        <FormControl>
                                                            <Input type="datetime-local" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name="usageLimit"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Usage Limit (Total)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </form>
                                </Form>
                            </DialogBody>
                            <DialogFooter>
                                <Button type="submit" form="promo-form" className="w-full" disabled={createMutation.isPending}>
                                    {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Promo
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Discount</TableHead>
                                <TableHead>Validity</TableHead>
                                <TableHead>Usage</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(promotions || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((promo) => (
                                <TableRow key={promo.id}>
                                    <TableCell className="font-medium">{promo.code}</TableCell>
                                    <TableCell>
                                        {promo.discountType === "percentage" ? `${promo.discountValue}%` : `$${promo.discountValue}`}
                                    </TableCell>
                                    <TableCell className="text-xs">
                                        {format(new Date(promo.validFrom), "MMM d, h:mm a")} - <br />
                                        {format(new Date(promo.validUntil), "MMM d, h:mm a")}
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            {promo.usageCount} / {promo.usageLimit ?? "∞"}
                                        </div>
                                        <div className="w-full h-1 bg-secondary rounded-full mt-1 overflow-hidden">
                                            <div
                                                className="h-full bg-primary"
                                                style={{ width: `${Math.min(100, (promo.usageCount / (promo.usageLimit || 1)) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${promo.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                            }`}>
                                            {promo.isActive ? "Active" : "Disabled"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => toggleMutation.mutate({ id: promo.id, isActive: !promo.isActive })}
                                            disabled={toggleMutation.isPending}
                                        >
                                            {promo.isActive ? (
                                                <PowerOff className="h-4 w-4 text-red-500" />
                                            ) : (
                                                <Power className="h-4 w-4 text-green-500" />
                                            )}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    <PaginationControls
                        currentPage={currentPage}
                        totalPages={Math.ceil((promotions?.length || 0) / itemsPerPage)}
                        onPageChange={(page) => {
                            setCurrentPage(page);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                </div>
            </div>
        </LayoutShell>
    );
}
