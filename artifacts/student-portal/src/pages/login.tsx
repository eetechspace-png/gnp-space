import React, { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Library, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const ParticleBackground = () => {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (windowSize.width === 0) return null;

  // Generate stable particles based on window dimensions
  const particles = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * windowSize.width,
    y: Math.random() * windowSize.height,
    size: Math.random() * 40 + 10,
    duration: Math.random() * 20 + 20,
    delay: Math.random() * -20,
    rotate: Math.random() * 360,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 dark:opacity-10 z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute border border-primary rounded-sm opacity-30"
          style={{
            width: p.size,
            height: p.size,
            x: p.x,
            y: p.y,
            rotate: p.rotate,
          }}
          animate={{
            y: [p.y, p.y - 100, p.y + 100, p.y],
            rotate: [p.rotate, p.rotate + 180, p.rotate + 360],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "linear",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
};

export default function LoginPage() {
  const [, setLocation] = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-background relative overflow-hidden">
      <ParticleBackground />

      <div className="absolute top-8 left-8 flex items-center gap-3 z-10">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg">
          <Library size={24} />
        </div>
        <div>
          <h1 className="font-serif font-bold text-xl leading-tight text-foreground tracking-tight">University</h1>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Student Portal</p>
        </div>
      </div>

      <motion.div 
        className="w-full max-w-md p-8 md:p-12 z-10 bg-card/80 backdrop-blur-xl border border-border shadow-2xl rounded-2xl"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mb-8">
          <h2 className="font-serif text-3xl font-bold text-foreground mb-2">Welcome back</h2>
          <p className="text-muted-foreground text-sm">Please sign in to access your academic records.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input 
                id="studentId" 
                placeholder="e.g. STD-2023-8942" 
                className="h-12 bg-background/50 focus:bg-background transition-colors"
                required 
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/" className="text-xs font-medium text-secondary hover:underline underline-offset-4">
                  Forgot password?
                </Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                className="h-12 bg-background/50 focus:bg-background transition-colors"
                required 
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="remember" />
            <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground cursor-pointer">
              Remember me on this device
            </Label>
          </div>

          <Button type="submit" className="w-full h-12 text-base font-semibold group shadow-md hover:shadow-lg transition-all">
            Sign In
            <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground">
            Having trouble signing in? <Link href="/" className="text-foreground font-medium hover:underline">Contact IT Support</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
