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
import { Globe, DollarSign, Save, Edit2, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Products() {
  const { countries, addCountry, updateCountryPrice, deleteCountry } = useApp();
  const { toast } = useToast();

  const [newCountry, setNewCountry] = useState({ country: '', price: '' });
  const [editingCountry, setEditingCountry] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');

  const handleAdd = () => {
    if (!newCountry.country || !newCountry.price) return;
    addCountry({ country: newCountry.country, price: parseFloat(newCountry.price) });
    setNewCountry({ country: '', price: '' });
    toast({ title: "Product Added", description: `${newCountry.country} added to catalog.` });
  };

  const startEdit = (country: string, price: number) => {
    setEditingCountry(country);
    setEditPrice(price.toString());
  };

  const saveEdit = () => {
    if (editingCountry) {
      updateCountryPrice(editingCountry, parseFloat(editPrice));
      setEditingCountry(null);
      toast({ title: "Price Updated", description: `New price for ${editingCountry} saved.` });
    }
  };

  const handleDelete = (countryName: string) => {
    if (window.confirm(`Delete ${countryName}? This cannot be undone.`)) {
      deleteCountry(countryName);
      toast({ title: "Product Deleted", description: `${countryName} has been removed.` });
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Products</h1>
            <p className="text-muted-foreground mt-2">Manage country pricing and service availability.</p>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* List Section */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                Active Countries
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country Name</TableHead>
                    <TableHead className="text-right">Standard Price</TableHead>
                    <TableHead className="w-[120px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {countries.map((c, i) => (
                    <TableRow key={i} className="group hover:bg-muted/50">
                      <TableCell className="font-medium">{c.country}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {editingCountry === c.country ? (
                          <Input 
                            type="number" 
                            className="h-8 w-24 ml-auto" 
                            value={editPrice} 
                            onChange={e => setEditPrice(e.target.value)}
                          />
                        ) : (
                          `$${c.price.toFixed(2)}`
                        )}
                      </TableCell>
                      <TableCell className="flex gap-1">
                        {editingCountry === c.country ? (
                          <Button variant="ghost" size="sm" className="text-green-600" onClick={saveEdit}>
                            Save
                          </Button>
                        ) : (
                          <>
                            <Button variant="ghost" size="sm" className="text-primary" onClick={() => startEdit(c.country, c.price)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" 
                              onClick={() => handleDelete(c.country)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Add/Edit Section */}
          <div className="space-y-4">
            <Card className="sticky top-24 border-primary/20 shadow-lg shadow-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">Add Country</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Country Name</label>
                  <Input 
                    placeholder="e.g. Netherlands" 
                    value={newCountry.country}
                    onChange={e => setNewCountry({...newCountry, country: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Standard Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      className="pl-8" 
                      value={newCountry.price}
                      onChange={e => setNewCountry({...newCountry, price: e.target.value})}
                    />
                  </div>
                </div>
                <Button className="w-full gap-2 mt-4" onClick={handleAdd}>
                  <Save className="w-4 h-4" />
                  Save Product
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
