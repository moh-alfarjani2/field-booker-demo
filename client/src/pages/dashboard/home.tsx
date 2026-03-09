import { useState } from "react";
import { useFields } from "@/hooks/use-fields";
import LayoutShell from "@/components/layout-shell";
import { FieldCard } from "@/components/field-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetBody } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import BookingModal from "./booking-modal";
import { Field } from "@shared/schema";
import { motion } from "framer-motion";

export default function DashboardHome() {
  const { data: fields, isLoading } = useFields();
  const [search, setSearch] = useState("");
  const [selectedField, setSelectedField] = useState<Field | null>(null);

  // Filter logic
  const filteredFields = fields?.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <LayoutShell>
      <div className="space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Find a Field</h1>
            <p className="text-muted-foreground">Discover and book the best sports venues near you.</p>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or location..."
                className="pl-9 bg-background shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0">
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <SheetBody>
                  <div className="grid gap-6 py-4">
                    <div className="space-y-2">
                      <Label>Sport Type</Label>
                      <RadioGroup defaultValue="all">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="all" id="all" />
                          <Label htmlFor="all">All Types</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="5v5" id="5v5" />
                          <Label htmlFor="5v5">5v5 Football</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="7v7" id="7v7" />
                          <Label htmlFor="7v7">7v7 Football</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="11v11" id="11v11" />
                          <Label htmlFor="11v11">11v11 Football</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                </SheetBody>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFields?.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                onBook={(f) => setSelectedField(f)}
              />
            ))}
            {filteredFields?.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                No fields found matching your search.
              </div>
            )}
          </div>
        )}

        {/* Booking Dialog */}
        <Dialog open={!!selectedField} onOpenChange={(open) => !open && setSelectedField(null)}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden sm:rounded-2xl gap-0">
            {selectedField && (
              <BookingModal field={selectedField} onClose={() => setSelectedField(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </LayoutShell>
  );
}
