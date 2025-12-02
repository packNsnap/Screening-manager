import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload as UploadIcon, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function BulkUpload() {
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
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <UploadIcon className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-semibold">Upload Initial Data Sheet</h3>
                  <p className="text-muted-foreground text-sm">
                    Drag and drop your Excel or CSV file here. Must contain columns: Screening ID, Country, Service, Applicant Name, Date Submitted.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Button variant="outline">Download Template</Button>
                  <Button>Select File</Button>
                </div>
              </CardContent>
            </Card>
            
            <div className="mt-8">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Recent Uploads</h4>
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileSpreadsheet className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="font-medium text-sm">batch_jan_24.xlsx</p>
                          <p className="text-xs text-muted-foreground">Uploaded 2 hours ago • 15 records</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Processed
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="close">
            <Card className="border-dashed border-2 border-border shadow-none bg-muted/10">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-6">
                <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                  <UploadIcon className="w-10 h-10 text-amber-600" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-semibold">Upload Closing Data Sheet</h3>
                  <p className="text-muted-foreground text-sm">
                    Update existing records. Required columns: Screening ID, Date Closed, Additional Fees.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Button variant="outline">Download Template</Button>
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white">Select Closing File</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
