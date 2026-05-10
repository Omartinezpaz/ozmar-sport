"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { RotatingAdBanner } from "@/components/ads/RotatingAdBanner";
import { useAuthStore } from "@/hooks/useAuth";
import Mounted from "@/components/Mounted";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useState } from "react";

import { Footer } from "@/components/common/Footer";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = useAuthStore((state) => state.user);
  const userPlan = user?.current_plan;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-700 relative font-barlow selection:bg-primary/20">
      {/* Vivid Background System */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 opacity-40" />
        <div className="absolute -top-24 -right-24 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[120px]" />
      </div>
      
      <div className="relative z-10">
        <Mounted>
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          
          <main className="lg:ml-[280px] pt-6 px-4 lg:px-12 pb-24 lg:pb-16 min-h-[calc(100vh-8rem)]">
            {/* 📢 Ad Position 1: Dashboard Top Banner */}
            <div className="max-w-[1600px] mx-auto w-full mb-8 relative z-20">
              <RotatingAdBanner 
                slotName="dashboard_top" 
                variant="horizontal"
                intervalSeconds={20}
                freeOnly={true}
                dismissible={true}
                userPlan={userPlan}
              />
            </div>

            <div className="max-w-[1600px] mx-auto w-full animate-fade-in relative z-10">
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
            </div>

            <div className="max-w-[1600px] mx-auto w-full mt-16 relative z-10">
              <RotatingAdBanner 
                slotName="dashboard_bottom" 
                variant="inline"
                intervalSeconds={25}
                freeOnly={true}
                userPlan={userPlan}
              />
            </div>
          </main>

          <div className="lg:ml-[280px]">
             <Footer />
          </div>
        </Mounted>
      </div>
    </div>
  );
}
