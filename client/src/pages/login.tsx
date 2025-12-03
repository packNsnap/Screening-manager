import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { useApp } from "@/lib/store";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [_, setLocation] = useLocation();
  const { login, user } = useApp();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Redirect if already logged in
  if (user) {
    setLocation("/dashboard");
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        toast({ title: "Login Failed", description: "Invalid username or password. Please try again.", variant: "destructive" });
        return;
      }

      const user = await response.json();
      login(user.username);
      setLocation("/dashboard");
      toast({ title: "Welcome back", description: "Successfully logged in to Plexus Admin." });
    } catch (error) {
      console.error("Login error:", error);
      toast({ title: "Error", description: "Login failed. Please try again.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <img src="/plexus-logo.png" alt="Plexus Global" className="h-16 mb-2" />
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">NetForce Tracker</h1>
            <p className="text-muted-foreground mt-1">Enter your credentials to access the admin portal.</p>
          </div>
        </div>

        <Card className="border-border shadow-xl">
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username" 
                  placeholder="plexususer" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              <Button type="submit" className="w-full text-base py-5 mt-2">
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="text-center text-xs text-muted-foreground">
          <p>Protected by Plexus Global Security Systems v1.0</p>
        </div>
      </div>
    </div>
  );
}
