import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Key, Copy, Check, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";

interface ApiKey {
  id: number;
  vendor_name: string;
  api_key: string;
  is_active: boolean;
  created_at: string;
}

export default function ApiKeys() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [newVendorName, setNewVendorName] = useState("");
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<ApiKey | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchApiKeys = async () => {
    try {
      const response = await fetch("/api/api-keys");
      const data = await response.json();
      setApiKeys(data);
    } catch (error) {
      console.error("Error fetching API keys:", error);
      toast({ title: "Error", description: "Failed to fetch API keys", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const handleCreateKey = async () => {
    if (!newVendorName) {
      toast({ title: "Error", description: "Please enter a vendor name", variant: "destructive" });
      return;
    }

    try {
      const response = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendor_name: newVendorName })
      });

      if (!response.ok) throw new Error("Failed to create API key");
      
      const data = await response.json();
      setNewlyCreatedKey(data.api_key);
      toast({ title: "Success", description: `API key created for "${newVendorName}"` });
      fetchApiKeys();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create API key", variant: "destructive" });
    }
  };

  const handleCopyKey = () => {
    if (newlyCreatedKey) {
      navigator.clipboard.writeText(newlyCreatedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied!", description: "API key copied to clipboard" });
    }
  };

  const handleCloseCreateDialog = () => {
    setCreateDialogOpen(false);
    setNewVendorName("");
    setNewlyCreatedKey(null);
    setCopied(false);
  };

  const handleDeactivateKey = async (apiKey: ApiKey) => {
    try {
      const response = await fetch(`/api/api-keys/${apiKey.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to deactivate API key");
      
      toast({ title: "Success", description: `API key for "${apiKey.vendor_name}" deactivated` });
      setDeactivateTarget(null);
      fetchApiKeys();
    } catch (error) {
      toast({ title: "Error", description: "Failed to deactivate API key", variant: "destructive" });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">API Keys</h1>
          <p className="text-muted-foreground mt-2">Manage API keys for vendor integrations.</p>
        </div>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Vendor API Keys</CardTitle>
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-create-api-key">
                  <Plus className="w-4 h-4" />
                  Create API Key
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {newlyCreatedKey ? "API Key Created" : "Create New API Key"}
                  </DialogTitle>
                </DialogHeader>
                {!newlyCreatedKey ? (
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="vendor-name">Vendor Name</Label>
                      <Input
                        id="vendor-name"
                        placeholder="e.g., Acme Verification Services"
                        value={newVendorName}
                        onChange={(e) => setNewVendorName(e.target.value)}
                        data-testid="input-vendor-name"
                      />
                    </div>
                    <Button className="w-full" onClick={handleCreateKey} data-testid="button-generate-key">
                      Generate API Key
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 py-4">
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 font-medium mb-2">
                        Save this key now! It won't be shown again.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label>API Key for {newVendorName}</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newlyCreatedKey}
                          readOnly
                          className="font-mono text-sm"
                          data-testid="text-new-api-key"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={handleCopyKey}
                          data-testid="button-copy-key"
                        >
                          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                    <Button className="w-full" onClick={handleCloseCreateDialog} data-testid="button-done">
                      Done
                    </Button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading API keys...</p>
            ) : apiKeys.length === 0 ? (
              <div className="text-center py-8">
                <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No API keys created yet</p>
                <p className="text-sm text-muted-foreground mt-1">Create an API key to allow vendors to submit screenings</p>
              </div>
            ) : (
              <div className="space-y-2">
                {apiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`row-api-key-${apiKey.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Key className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold" data-testid={`text-vendor-name-${apiKey.id}`}>
                            {apiKey.vendor_name}
                          </p>
                          <Badge variant={apiKey.is_active ? "default" : "secondary"}>
                            {apiKey.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono" data-testid={`text-api-key-${apiKey.id}`}>
                          {apiKey.api_key}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Created: {formatDate(apiKey.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {apiKey.is_active && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeactivateTarget(apiKey)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              data-testid={`button-deactivate-${apiKey.id}`}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogTitle>Deactivate API Key</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to deactivate the API key for "{deactivateTarget?.vendor_name}"? 
                              The vendor will no longer be able to submit screenings using this key.
                            </AlertDialogDescription>
                            <div className="flex gap-2 justify-end">
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deactivateTarget && handleDeactivateKey(deactivateTarget)}
                                data-testid="button-confirm-deactivate"
                              >
                                Deactivate
                              </AlertDialogAction>
                            </div>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vendor API Documentation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Endpoint URL</h4>
              <code className="block p-3 bg-muted rounded-lg text-sm font-mono">
                POST /api/vendor/screenings
              </code>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Authentication</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Include the API key in the request header:
              </p>
              <code className="block p-3 bg-muted rounded-lg text-sm font-mono">
                X-API-Key: [vendor-api-key]
              </code>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Request Body (JSON)</h4>
              <pre className="block p-3 bg-muted rounded-lg text-sm font-mono overflow-x-auto">
{`{
  "screening_id": "3922857",
  "applicant_name": "John Smith",
  "country": "USA",
  "service": "Employment",
  "date_submitted": "2024-12-03",
  "status": "Open"
}`}
              </pre>
              <p className="text-sm text-muted-foreground mt-2">
                All 6 fields are required. Pricing can be added later through the admin portal.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Bulk Upload Endpoint</h4>
              <code className="block p-3 bg-muted rounded-lg text-sm font-mono">
                POST /api/vendor/screenings/bulk
              </code>
              <p className="text-sm text-muted-foreground mt-2">
                Send an array of screening objects for bulk submission.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
