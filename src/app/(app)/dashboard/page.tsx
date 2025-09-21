"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Plus, Upload, Search, Bot, FileText, BarChart3 } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Overview</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-100">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-4">
                Build Better Presentations, Faster
              </h1>
              <p className="text-xl text-slate-600 mb-6">
                Welcome to AI Plays Builder! Upload your slide decks, search with natural language,
                and create targeted presentations in minutes using our AI-powered workflow.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Link href="/search">
                    <Search className="mr-2 h-4 w-4" />
                    Start Building
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/upload">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Slides
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/search" className="group">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-blue-500/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                    <Search className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Search & Build</h3>
                    <p className="text-sm text-slate-600">Find slides and create presentations</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/upload" className="group">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-green-500/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                    <Upload className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Upload Library</h3>
                    <p className="text-sm text-slate-600">Add PDFs and PowerPoints</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/library" className="group">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-purple-500/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Slide Library</h3>
                    <p className="text-sm text-slate-600">Browse all presentations</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Stats Section */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-slate-600">Total Presentations</span>
              </div>
              <div className="text-3xl font-bold text-slate-800">24</div>
              <div className="text-sm text-green-600">+3 this week</div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-slate-600">Total Slides</span>
              </div>
              <div className="text-3xl font-bold text-slate-800">486</div>
              <div className="text-sm text-green-600">+52 this week</div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Bot className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-slate-600">AI Searches</span>
              </div>
              <div className="text-3xl font-bold text-slate-800">127</div>
              <div className="text-sm text-green-600">+15 this week</div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Plus className="h-5 w-5 text-orange-600" />
                <span className="text-sm font-medium text-slate-600">Created Decks</span>
              </div>
              <div className="text-3xl font-bold text-slate-800">12</div>
              <div className="text-sm text-green-600">+4 this week</div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-800">Recent Activity</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Bot className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">Created "Q4 Marketing Strategy" presentation</p>
                    <p className="text-sm text-slate-600">Used 8 slides from Sales & Marketing deck</p>
                  </div>
                  <span className="text-sm text-slate-500">2 hours ago</span>
                </div>

                <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-100">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Upload className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">Uploaded "Product Launch 2024.pptx"</p>
                    <p className="text-sm text-slate-600">25 slides processed and indexed</p>
                  </div>
                  <span className="text-sm text-slate-500">1 day ago</span>
                </div>

                <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Search className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">Searched for "YouTube audience engagement"</p>
                    <p className="text-sm text-slate-600">Found 12 relevant slides across 3 presentations</p>
                  </div>
                  <span className="text-sm text-slate-500">2 days ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}