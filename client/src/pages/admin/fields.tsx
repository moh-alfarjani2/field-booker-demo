import LayoutShell from "@/components/layout-shell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Field, insertFieldSchema } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Loader2, MapPin, Activity, DollarSign } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
    DialogFooter,
    DialogBody
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PaginationControls } from "@/components/PaginationControls";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export default function AdminFields() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingField, setEditingField] = useState<Field | null>(null);
    const [fieldToDelete, setFieldToDelete] = useState<number | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 30;

    const { data: fields, isLoading } = useQuery<Field[]>({
        queryKey: ["/api/fields"]
    });

    const form = useForm({
        resolver: zodResolver(insertFieldSchema),
        defaultValues: {
            name: "",
            type: "",
            pricePerHour: "0.00",
            location: "",
            description: "",
            images: [] as string[],
            features: {},
            isMaintenance: false,
            latitude: "0",
            longitude: "0",
        }
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/fields", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error("Failed to create pitch");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
            setIsDialogOpen(false);
            form.reset();
            toast({ title: "Success", description: "Pitch created successfully" });
        }
    });

    const updateMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/fields/${editingField?.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error("Failed to update pitch");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
            setIsDialogOpen(false);
            setEditingField(null);
            form.reset();
            toast({ title: "Success", description: "Pitch updated successfully" });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/fields/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete pitch");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
            toast({ title: "Deleted", description: "Pitch removed successfully" });
        }
    });

    const onSubmit = (data: any) => {
        if (editingField) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (field: Field) => {
        setEditingField(field);
        form.reset({
            name: field.name,
            type: field.type,
            pricePerHour: field.pricePerHour,
            location: field.location,
            description: field.description || "",
            images: field.images || [],
            features: field.features || {},
            isMaintenance: !!field.isMaintenance,
            latitude: field.latitude || "0",
            longitude: field.longitude || "0",
        });
        setIsDialogOpen(true);
    };

    return (
        <LayoutShell>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-display font-bold">Manage Pitches</h1>
                        <p className="text-muted-foreground">Add, edit, or remove pitches from your inventory.</p>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={(open: boolean) => {
                        setIsDialogOpen(open);
                        if (!open) {
                            setEditingField(null);
                            form.reset();
                        }
                    }}>
                        <DialogTrigger asChild>
                            <Button className="shadow-lg shadow-primary/20">
                                <Plus className="mr-2 h-4 w-4" /> Add Pitch
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingField ? "Edit Pitch" : "Add New Pitch"}</DialogTitle>
                                <DialogDescription>
                                    Fill in the details below to {editingField ? "update" : "create"} a pitch.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogBody>
                                <Form {...form}>
                                    <form id="field-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Pitch Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g., Wembley Turf A" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="type"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Type</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="5v5, 7v7..." {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="pricePerHour"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Price/hr ($)</FormLabel>
                                                        <FormControl>
                                                            <Input type="text" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name="location"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Location</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g., North Wing, Main Campus" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="latitude"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Latitude</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g., 51.5074" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="longitude"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Longitude</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g., -0.1278" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name="description"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Description</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="Describe facilities, turf quality..."
                                                            className="resize-none"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="isMaintenance"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <div className="space-y-1 leading-none">
                                                        <FormLabel>Under Maintenance</FormLabel>
                                                        <p className="text-xs text-muted-foreground">
                                                            Hide this pitch from public booking.
                                                        </p>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                    </form>
                                </Form>
                            </DialogBody>
                            <DialogFooter>
                                <Button
                                    type="submit"
                                    form="field-form"
                                    className="w-full"
                                    disabled={createMutation.isPending || updateMutation.isPending}
                                >
                                    {(createMutation.isPending || updateMutation.isPending) && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    {editingField ? "Update Pitch" : "Create Pitch"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-primary" />
                            Pitch Inventory
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex justify-center py-20">
                                <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                            </div>
                        ) : (
                            <div className="rounded-md border bg-card">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50">
                                            <TableHead className="w-[200px]">Name</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Price/hr</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(fields || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((field: Field) => (
                                            <TableRow key={field.id} className="hover:bg-muted/30 transition-colors">
                                                <TableCell className="font-bold">{field.name}</TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        {field.location}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="font-normal">{field.type}</Badge>
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    <div className="flex items-center text-emerald-600">
                                                        <DollarSign className="h-3 w-3" />
                                                        {field.pricePerHour}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {field.isMaintenance ? (
                                                        <Badge variant="destructive" className="animate-pulse">Maintenance</Badge>
                                                    ) : (
                                                        <Badge className="bg-emerald-500 hover:bg-emerald-600 transition-colors">Active</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="hover:text-primary transition-colors"
                                                            onClick={() => handleEdit(field)}
                                                        >
                                                            <Edit2 className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-muted-foreground hover:text-destructive transition-colors"
                                                            onClick={() => {
                                                                setFieldToDelete(field.id);
                                                                setIsDeleteDialogOpen(true);
                                                            }}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {fields?.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-20 text-muted-foreground italic">
                                                    No pitches found. Click "Add Pitch" to get started.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <PaginationControls
                                    currentPage={currentPage}
                                    totalPages={Math.ceil((fields?.length || 0) / itemsPerPage)}
                                    onPageChange={(page) => {
                                        setCurrentPage(page);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                <ConfirmDialog
                    open={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}
                    title="Delete Pitch"
                    description="Are you sure you want to delete this pitch? This action cannot be undone."
                    onConfirm={() => {
                        if (fieldToDelete) {
                            deleteMutation.mutate(fieldToDelete, {
                                onSuccess: () => setIsDeleteDialogOpen(false)
                            });
                        }
                    }}
                    variant="destructive"
                    confirmText="Delete"
                    isLoading={deleteMutation.isPending}
                />
            </div>
        </LayoutShell>
    );
}
