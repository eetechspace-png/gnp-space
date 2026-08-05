import { Link, useLocation } from "wouter";
import { GraduationCap, Map, BookOpen, User, LifeBuoy, Menu, X } from "lucide-react";
import { useState } from "react";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Career Roadmap", icon: Map },
    { href: "/courses", label: "University Courses", icon: BookOpen },
    { href: "/syllabus", label: "Syllabus Search", icon: GraduationCap },
    { href: "/profile", label: "Student Profile", icon: User },
    { href: "/support", label: "Support", icon: LifeBuoy },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b bg-primary text-primary-foreground shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-secondary text-secondary-foreground p-1.5 rounded-md group-hover:scale-105 transition-transform duration-300">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="font-serif font-bold text-xl tracking-wide">CareerPath</span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-primary-foreground/10 text-white' 
                      : 'text-primary-foreground/70 hover:text-white hover:bg-primary-foreground/5'}
                  `}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 -mr-2 text-primary-foreground/80 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-30 bg-primary/95 backdrop-blur-sm border-b">
          <nav className="flex flex-col p-4 gap-2">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-md text-base font-medium transition-colors
                    ${isActive 
                      ? 'bg-primary-foreground/10 text-white' 
                      : 'text-primary-foreground/70 hover:text-white hover:bg-primary-foreground/5'}
                  `}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full mx-auto animate-in fade-in duration-500">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="border-t py-6 md:py-0 bg-card text-muted-foreground">
        <div className="container mx-auto px-4 h-16 flex flex-col md:flex-row items-center justify-between text-sm">
          <p>© {new Date().getFullYear()} CareerPath Student Portal. Authorized resource.</p>
          <div className="flex gap-4 mt-2 md:mt-0">
            <span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}