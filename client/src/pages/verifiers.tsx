import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Save, X, Zap } from "lucide-react";
import { useApp } from "@/lib/store";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Verifiers() {
  const { verifiers, countries, screenings, addVerifier, updateVerifierInfo, deleteVerifier, bulkAssignVerifier: doBulkAssign } = useApp();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newVerifier, setNewVerifier] = useState({ name: '', countries: [] as string[] });
  const [editingVerifier, setEditingVerifier] = useState<any>(null);
  const [selectedVerifier, setSelectedVerifier] = useState<string>('');
  const [bulkAssignIds, setBulkAssignIds] = useState<string>('');

  const handleAddVerifier = async () => {
    if (!newVerifier.name || newVerifier.countries.length === 0) {
      toast({ title: "Missing fields", description: "Enter name and select at least one country", variant: "destructive" });
      return;
    }

    try {
      await addVerifier({
        name: newVerifier.name,
        countries: newVerifier.countries
      });
      setIsAddOpen(false);
      setNewVerifier({ name: '', countries: [] });
      toast({ title: "Verifier Added", description: `${newVerifier.name} has been added.` });
    } catch (error) {
      console.error("Add verifier error:", error);
      toast({ title: "Error", description: "Failed to add verifier. Please try again.", variant: "destructive" });
    }
  };

  const handleEditSave = async () => {
    if (!editingVerifier.name || editingVerifier.countries.length === 0) {
      toast({ title: "Missing fields", description: "Enter name and select at least one country", variant: "destructive" });
      return;
    }

    try {
      await updateVerifierInfo(editingVerifier.id, editingVerifier.name, editingVerifier.countries);
      setEditingId(null);
      toast({ title: "Verifier Updated", description: `${editingVerifier.name} has been updated.` });
    } catch (error) {
      console.error("Update verifier error:", error);
      toast({ title: "Error", description: "Failed to update verifier. Please try again.", variant: "destructive" });
    }
  };

  const handleBulkAssign = () => {
    if (!selectedVerifier) {
      toast({ title: "Select verifier", description: "Please select a verifier", variant: "destructive" });
      return;
    }

    if (!bulkAssignIds.trim()) {
      toast({ title: "Enter IDs", description: "Paste screening IDs (one per line or comma-separated)", variant: "destructive" });
      return;
    }

    // Parse IDs - support both comma-separated and line-separated
    const ids = bulkAssignIds
      .split(/[,\n]/)
      .map(id => id.trim())
      .filter(id => id.length > 0);

    console.log("Trying to assign IDs:", ids);
    console.log("Available screenings:", screenings.map(s => ({ id: s.id, screening_id: s.screening_id })));

    const assigned = doBulkAssign(ids, selectedVerifier);
    
    if (assigned === 0) {
      toast({ 
        title: "No screenings found", 
        description: `Could not find screenings with IDs: ${ids.join(", ")}. Check the Screenings tab for correct IDs.`,
        variant: "destructive"
      });
    } else {
      toast({ 
        title: "Screenings Assigned", 
        description: `Successfully assigned ${assigned} screening(s)` 
      });
    }

    setIsBulkAssignOpen(false);
    setBulkAssignIds('');
    setSelectedVerifier('');
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Verifiers</h1>
            <p className="text-muted-foreground mt-2">Manage verification team and their assigned countries.</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isBulkAssignOpen} onOpenChange={setIsBulkAssignOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Zap className="w-4 h-4" />
                  Bulk Assign
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Bulk Assign Screenings to Verifier</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="verifier-select" className="text-right">Verifier</Label>
                    <Select 
                      onValueChange={setSelectedVerifier}
                      value={selectedVerifier}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select verifier" />
                      </SelectTrigger>
                      <SelectContent>
                        {verifiers.map(v => (
                          <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="screening-ids">Screening IDs</Label>
                    <textarea 
                      id="screening-ids"
                      value={bulkAssignIds}
                      onChange={e => setBulkAssignIds(e.target.value)}
                      placeholder="Paste screening IDs here (one per line or comma-separated)&#10;Example: SCR-2024-001, SCR-2024-002, SCR-2024-003"
                      className="w-full h-32 p-3 border border-border rounded-md font-mono text-sm bg-background text-foreground"
                    />
                    <p className="text-xs text-muted-foreground">
                      Use these available Screening IDs:
                    </p>
                    <div className="bg-muted/50 p-2 rounded text-xs font-mono space-y-1">
                      {screenings.length > 0 ? (
                        screenings.map(s => (
                          <div key={s.id} className="text-muted-foreground">
                            {s.id} ({s.applicant_name})
                          </div>
                        ))
                      ) : (
                        <div className="text-muted-foreground">No screenings available</div>
                      )}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsBulkAssignOpen(false)}>Cancel</Button>
                  <Button onClick={handleBulkAssign}>Assign Screenings</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Verifier
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Verifier</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input 
                    id="name" 
                    value={newVerifier.name}
                    onChange={e => setNewVerifier({...newVerifier, name: e.target.value})}
                    placeholder="e.g. Sarah Johnson"
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-start gap-4">
                  <Label htmlFor="countries" className="text-right mt-2">Countries</Label>
                  <div className="col-span-3 space-y-2">
                    {countries.map(c => (
                      <div key={c.country} className="flex items-center">
                        <input 
                          type="checkbox"
                          id={`country-${c.country}`}
                          checked={newVerifier.countries.includes(c.country)}
                          onChange={e => {
                            if (e.target.checked) {
                              setNewVerifier({...newVerifier, countries: [...newVerifier.countries, c.country]});
                            } else {
                              setNewVerifier({...newVerifier, countries: newVerifier.countries.filter((x: string) => x !== c.country)});
                            }
                          }}
                          className="w-4 h-4"
                        />
                        <Label htmlFor={`country-${c.country}`} className="ml-2 cursor-pointer text-sm">{c.country}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleAddVerifier}>Save Verifier</Button>
              </DialogFooter>
            </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card>
          <CardHeader className="border-b border-border bg-muted/30">
            <CardTitle>Verification Team</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Name</TableHead>
                  <TableHead>Countries Assigned</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {verifiers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      No verifiers added yet.
                    </TableCell>
                  </TableRow>
                )}
                {verifiers.map((verifier) => (
                  <TableRow key={verifier.id} className="hover:bg-muted/50 transition-colors group">
                    {editingId === verifier.id ? (
                      <>
                        <TableCell>
                          <Input 
                            value={editingVerifier.name}
                            onChange={e => setEditingVerifier({...editingVerifier, name: e.target.value})}
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 max-h-32 overflow-y-auto">
                            {countries.map(c => (
                              <div key={c.country} className="flex items-center">
                                <input 
                                  type="checkbox"
                                  id={`edit-country-${c.country}`}
                                  checked={editingVerifier.countries.includes(c.country)}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      setEditingVerifier({...editingVerifier, countries: [...editingVerifier.countries, c.country]});
                                    } else {
                                      setEditingVerifier({...editingVerifier, countries: editingVerifier.countries.filter((x: string) => x !== c.country)});
                                    }
                                  }}
                                  className="w-3 h-3"
                                />
                                <Label htmlFor={`edit-country-${c.country}`} className="ml-2 cursor-pointer text-xs">{c.country}</Label>
                              </div>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-green-600"
                              onClick={handleEditSave}
                            >
                              <Save className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-muted-foreground"
                              onClick={() => setEditingId(null)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell className="font-medium">{verifier.name}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {verifier.countries.map(country => (
                              <Badge key={country} variant="secondary" className="text-xs">
                                {country}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-primary"
                              onClick={() => {
                                setEditingId(verifier.id);
                                setEditingVerifier({...verifier});
                              }}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-destructive"
                              onClick={async () => {
                                if (window.confirm(`Delete ${verifier.name}? This cannot be undone.`)) {
                                  try {
                                    await deleteVerifier(verifier.id);
                                    toast({ title: "Verifier Deleted", description: `${verifier.name} has been removed.` });
                                  } catch (error) {
                                    console.error("Delete verifier error:", error);
                                    toast({ title: "Error", description: "Failed to delete verifier. Please try again.", variant: "destructive" });
                                  }
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
