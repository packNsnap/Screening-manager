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
import { MOCK_COUNTRIES } from "@/lib/mock-data";
import { Plus, Globe, DollarSign, Save } from "lucide-react";

export default function Products() {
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
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_COUNTRIES.map((c, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{c.country}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        ${c.price.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="text-primary">
                          Edit
                        </Button>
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
                  <Input placeholder="e.g. Netherlands" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Standard Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input type="number" placeholder="0.00" className="pl-8" />
                  </div>
                </div>
                <Button className="w-full gap-2 mt-4">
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
