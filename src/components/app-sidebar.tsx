import React from "react";
import {
  Home,
  LayoutDashboard,
  PlusCircle,
  Lock,
  ShieldCheck,
  Zap,
  Info,
  LogOut
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth-store";
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const menuItems = [
    { title: "Landing", icon: Home, path: "/" },
    { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { title: "Create Drop", icon: PlusCircle, path: "/messages/new" },
  ];
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <Sidebar className="border-r border-white/5 bg-slate-950/50 backdrop-blur-xl">
      <SidebarHeader className="py-6">
        <div className="flex items-center gap-3 px-3">
          <div className="h-10 w-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-[0_0_15px_-3px_rgba(139,92,246,0.5)]">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">CipherLink</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-slate-500 uppercase text-[10px] tracking-widest font-bold px-4 mb-2">Platform</SidebarGroupLabel>
          <SidebarMenu className="px-2">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  asChild
                  isActive={location.pathname === item.path}
                  className={cn(
                    "rounded-xl h-11 px-4 transition-all duration-200",
                    location.pathname === item.path
                      ? "bg-violet-500/10 text-violet-400 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Link to={item.path}>
                    <item.icon className="size-5" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {user && (
          <SidebarGroup className="mt-4">
            <SidebarGroupLabel className="text-slate-500 uppercase text-[10px] tracking-widest font-bold px-4 mb-2">Account</SidebarGroupLabel>
            <SidebarMenu className="px-2">
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={handleLogout}
                  className="text-red-400/80 hover:text-red-400 hover:bg-red-500/5 h-11 px-4 rounded-xl"
                >
                  <LogOut className="size-5" /> <span>Terminate Session</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-slate-500 uppercase text-[10px] tracking-widest font-bold px-4 mb-2">Resources</SidebarGroupLabel>
          <SidebarMenu className="px-2">
            <SidebarMenuItem>
              <SidebarMenuButton className="text-slate-400 hover:text-white h-11 px-4 rounded-xl">
                <ShieldCheck className="size-5" /> <span>Security Protocol</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton className="text-slate-400 hover:text-white h-11 px-4 rounded-xl">
                <Zap className="size-5" /> <span>API Access</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-3 h-3 text-violet-400" />
            <span className="text-[10px] font-bold uppercase text-slate-500">System Status</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-300">All Nodes Secure</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}