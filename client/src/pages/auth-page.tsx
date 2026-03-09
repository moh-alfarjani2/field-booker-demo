import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { insertUserSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Loader2, Eye, EyeOff } from "lucide-react";

// Auth schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = insertUserSchema.extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function AuthPage() {
  const [_, setLocation] = useLocation();
  const { user, login, register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  // Parse query param manually since wouter doesn't have a built-in hook for it
  const searchParams = new URLSearchParams(window.location.search);
  const defaultTab = searchParams.get("tab") === "register" ? "register" : "login";

  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [user, setLocation]);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "admin", password: "admin" },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      name: "",
      email: "",
      role: "customer"
    },
  });

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Hero/Image */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10 z-0" />
        {/* Abstract pattern */}
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-2 font-display text-3xl font-bold">
            <Trophy className="h-8 w-8" />
            Fieldify
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <blockquote className="text-2xl font-medium leading-normal">
            "The best way to predict the future is to create it. Kick off your game with Fieldify."
          </blockquote>
          <p className="opacity-80">Join thousands of players booking pitches daily.</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex items-center justify-center p-8 bg-muted/20">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:hidden mb-8">
            <div className="flex items-center justify-center gap-2 font-display text-2xl font-bold text-primary">
              <Trophy className="h-6 w-6" />
              Fieldify
            </div>
          </div>

          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl font-display">Welcome</CardTitle>
              <CardDescription>Enter your details to access your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={defaultTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Sign In</TabsTrigger>
                  <TabsTrigger value="register">New Account</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={loginForm.handleSubmit((data) => login.mutate(data))} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input id="username" {...loginForm.register("username")} placeholder="Username" />
                      {loginForm.formState.errors.username && (
                        <p className="text-xs text-destructive">{loginForm.formState.errors.username.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          {...loginForm.register("password")}
                          placeholder="••••••••"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {loginForm.formState.errors.password && (
                        <p className="text-xs text-destructive">{loginForm.formState.errors.password.message}</p>
                      )}
                    </div>
                    <Button type="submit" className="w-full mt-2" disabled={login.isPending}>
                      {login.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Sign In
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={registerForm.handleSubmit((data) => register.mutate(data))} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-name">Full Name</Label>
                        <Input id="reg-name" {...registerForm.register("name")} placeholder="John Doe" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-user">Username</Label>
                        <Input id="reg-user" {...registerForm.register("username")} placeholder="username" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email Address</Label>
                      <Input id="reg-email" type="email" {...registerForm.register("email")} placeholder="example@mail.com" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-pass">Password</Label>
                        <Input id="reg-pass" type="password" {...registerForm.register("password")} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-confirm">Confirm</Label>
                        <Input id="reg-confirm" type="password" {...registerForm.register("confirmPassword")} />
                      </div>
                    </div>
                    {/* Hidden role field defaults to customer */}
                    <input type="hidden" {...registerForm.register("role")} />

                    <Button type="submit" className="w-full mt-2" disabled={register.isPending}>
                      {register.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
