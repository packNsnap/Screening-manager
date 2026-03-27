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
import { Plus, Trash2, Edit2, Save, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Verifiers() {
  const { verifiers, countries, addVerifier, updateVerifierInfo, deleteVerifier } = useApp();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newVerifier, setNewVerifier] = useState({ name: '', countries: [] as string[] });
  const [editingVerifier, setEditingVerifier] = useState<any>(null);

  const handleAddVerifier = () => {
    if (!newVerifier.name || newVerifier.countries.length === 0) {
      toast({ title: "Missing fields", description: "Enter name and select at least one country", variant: "destructive" });
      return;
    }

    addVerifier({
      id: Math.random().toString(36).substr(2, 9),
      name: newVerifier.name,
      countries: newVerifier.countries
    });

    setIsAddOpen(false);
    setNewVerifier({ name: '', countries: [] });
    toast({ title: "Verifier Added", description: `${newVerifier.name} has been added.` });
  };

  const handleEditSave = () => {
    if (!editingVerifier.name || editingVerifier.countries.length === 0) {
      toast({ title: "Missing fields", description: "Enter name and select at least one country", variant: "destructive" });
      return;
    }

    updateVerifierInfo(editingVerifier.id, editingVerifier.name, editingVerifier.countries);
    setEditingId(null);
    toast({ title: "Verifier Updated", description: `${editingVerifier.name} has been updated.` });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Verifiers</h1>
            <p className="text-muted-foreground mt-2">Manage verification team and their assigned countries.</p>
          </div>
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
                              onClick={() => {
                                if (window.confirm(`Delete ${verifier.name}? This cannot be undone.`)) {
                                  deleteVerifier(verifier.id);
                                  toast({ title: "Verifier Deleted", description: `${verifier.name} has been removed.` });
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
