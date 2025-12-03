import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload as UploadIcon, FileSpreadsheet, CheckCircle2, Loader2, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApp } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import Papa from "papaparse";

function downloadTemplate(filename: string, headers: string[], sampleData: string[]) {
  const csvContent = [headers.join(','), ...sampleData].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function BulkUpload() {
  const { importScreenings, importClosing } = useApp();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'initial' | 'close') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          if (type === 'initial') {
            const validRows = results.data.filter(row => row['Screening ID'] && row['Country'] && row['Service'] && row['Applicant Name']);
            if (validRows.length === 0) {
              toast({ title: "No Valid Data", description: "No valid rows found in the file. Check required columns.", variant: "destructive" });
              setIsUploading(false);
              return;
            }
            await importScreenings(validRows);
            toast({ title: "Import Successful", description: `Imported ${validRows.length} new records.` });
          } else {
            const validRows = results.data.filter(row => row['Screening ID'] && row['Date Closed']);
            if (validRows.length === 0) {
              toast({ title: "No Valid Data", description: "No valid rows found in the file. Check required columns.", variant: "destructive" });
              setIsUploading(false);
              return;
            }
            await importClosing(validRows);
            toast({ title: "Update Successful", description: `Processed updates for ${validRows.length} records.` });
          }
        } catch (error) {
          console.error("Import error:", error);
          toast({ 
            title: "Import Failed", 
            description: error instanceof Error ? error.message : "Failed to import data. Please try again.", 
            variant: "destructive" 
          });
        } finally {
          setIsUploading(false);
        }
      },
      error: (error) => {
        toast({ title: "Import Failed", description: error.message, variant: "destructive" });
        setIsUploading(false);
      }
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Bulk Upload</h1>
          <p className="text-muted-foreground mt-2">Import screenings and update statuses in bulk.</p>
        </div>

        <Tabs defaultValue="initial" className="w-full max-w-4xl">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="initial">Initial Upload (New)</TabsTrigger>
            <TabsTrigger value="close">Closing Upload (Update)</TabsTrigger>
          </TabsList>

          <TabsContent value="initial">
            <Card className="border-dashed border-2 border-border shadow-none bg-muted/10">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4 relative">
                  {isUploading ? (
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  ) : (
                    <UploadIcon className="w-10 h-10 text-primary" />
                  )}
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-semibold">Upload Initial Data Sheet</h3>
                  <p className="text-muted-foreground text-sm">
                    Select a CSV file. Required columns: Screening ID, Country, Service, Applicant Name.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Button 
                    variant="outline"
                    className="gap-2"
                    onClick={() => downloadTemplate(
                      'screening_template.csv',
                      ['Screening ID', 'Country', 'Service', 'Applicant Name', 'Date Submitted'],
                      [
                        'SCR-2024-001,United States,Standard Background,John Smith,2024-12-02',
                        'SCR-2024-002,United Kingdom,Criminal Record Check,Jane Doe,2024-12-02',
                        'SCR-2024-003,Germany,Education Verification,Hans Mueller,2024-12-02'
                      ]
                    )}
                  >
                    <Download className="w-4 h-4" />
                    Download Template
                  </Button>
                  <div className="relative">
                    <input 
                      type="file" 
                      accept=".csv" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={(e) => handleFileUpload(e, 'initial')}
                      disabled={isUploading}
                    />
                    <Button disabled={isUploading}>
                      {isUploading ? "Processing..." : "Select CSV File"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="close">
            <Card className="border-dashed border-2 border-border shadow-none bg-muted/10">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-6">
                <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                   {isUploading ? (
                    <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
                  ) : (
                    <UploadIcon className="w-10 h-10 text-amber-600" />
                  )}
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-semibold">Upload Closing Data Sheet</h3>
                  <p className="text-muted-foreground text-sm">
                    Update existing records. Required columns: Screening ID, Date Closed, Additional Fees.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Button 
                    variant="outline"
                    className="gap-2"
                    onClick={() => downloadTemplate(
                      'screening_closing_template.csv',
                      ['Screening ID', 'Date Closed', 'Additional Fees'],
                      [
                        'SCR-2024-001,2024-12-05,0',
                        'SCR-2024-002,2024-12-06,15.50',
                        'SCR-2024-003,2024-12-07,0'
                      ]
                    )}
                  >
                    <Download className="w-4 h-4" />
                    Download Template
                  </Button>
                  <div className="relative">
                     <input 
                      type="file" 
                      accept=".csv" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={(e) => handleFileUpload(e, 'close')}
                      disabled={isUploading}
                    />
                    <Button className="bg-amber-600 hover:bg-amber-700 text-white" disabled={isUploading}>
                       {isUploading ? "Processing..." : "Select Closing CSV"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
