"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { RotatingAdBanner } from "@/components/ads/RotatingAdBanner";
import { useAuthStore } from "@/store/useAuthStore";
import Mounted from "@/components/Mounted";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuthStore();
  const userPlan = user?.current_plan;

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-primary/20 font-barlow">
      {/* Global Dashboard Background — Elite Dynamic Style */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--primary-rgb,29,158,117)_0.03_1px,transparent_1px),linear-gradient(to_bottom,var(--primary-rgb,29,158,117)_0.03_1px,transparent_1px)] bg-[size:64px_64px]" 
             style={{ opacity: 0.2 }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(var(--primary-rgb,29,158,117),0.05),transparent_60%)]" />
        <div className="absolute -top-24 -right-24 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-background to-transparent" />
      </div>
      
      <div className="relative z-10">
        <Mounted>
          <Sidebar />
          <Header />
          
          <main className="lg:ml-64 pt-6 px-4 lg:px-8 pb-24 lg:pb-16 min-h-[calc(100vh-6rem)]">
            {/* 📢 Ad Position 1: Dashboard Top Banner */}
            <div className="max-w-7xl mx-auto w-full mb-6">
              <RotatingAdBanner 
                slotName="dashboard_top" 
                variant="horizontal"
                intervalSeconds={20}
                freeOnly={true}
                dismissible={true}
                userPlan={userPlan}
              />
            </div>

            <div className="max-w-7xl mx-auto w-full animate-fade-in">
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
            </div>

            {/* 📢 Ad Position 2: Dashboard Bottom Banner */}
            <div className="max-w-7xl mx-auto w-full mt-10">
              <RotatingAdBanner 
                slotName="dashboard_bottom" 
                variant="inline"
                intervalSeconds={25}
                freeOnly={true}
                userPlan={userPlan}
              />
            </div>
          </main>
        </Mounted>
      </div>
    </div>
  );
}
