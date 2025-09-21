"use client";

import { useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ChatInput } from "@/components/search/chat-input";
import { Loader } from "@/components/search/loader";
import { Button } from "@/components/ui/button";
import { Search, Lightbulb, Target, Users } from "lucide-react";

type AppState = 'SEARCH' | 'LOADING' | 'RESULTS';

export default function SearchPage() {
  const [appState, setAppState] = useState<AppState>('SEARCH');
  const [query, setQuery] = useState('');

  const handleQuerySubmit = async (newQuery: string) => {
    setQuery(newQuery);
    setAppState('LOADING');

    // Simulate API call
    setTimeout(() => {
      setAppState('RESULTS');
    }, 2000);
  };

  const exampleQueries = [
    {
      icon: Target,
      title: "Platform Strategy",
      query: "Find slides that highlight the football fandom on YouTube and why it's the best platform to reach this audience",
      color: "blue"
    },
    {
      icon: Lightbulb,
      title: "AI Innovation",
      query: "Create a pitch deck that highlights the power of AI Search",
      color: "purple"
    },
    {
      icon: Users,
      title: "Audience Insights",
      query: "My client thinks that all young audiences are on TikTok, create a presentation to highlight their highest engagement in terms of watch time is actually on YouTube",
      color: "green"
    }
  ];

  const renderContent = () => {
    if (appState === 'LOADING') {
      let message = "Analyzing your request...";
      return <Loader message={message} />;
    }

    if (appState === 'RESULTS') {
      return (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Search Results</h2>
          <p className="text-slate-600 mb-6">
            Found presentations and slides for: "{query}"
          </p>
          <Button
            onClick={() => setAppState('SEARCH')}
            variant="outline"
          >
            New Search
          </Button>
        </div>
      );
    }

    return (
      <>
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-4">
            Search Your Slide Library
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
            Use natural language to find the perfect slides for your presentation.
            Describe your goal, audience, or the story you want to tell.
          </p>
        </div>

        <div className="mb-12">
          <ChatInput
            onSend={handleQuerySubmit}
            disabled={false}
            placeholder="e.g., 'Find slides that highlight the football fandom on YouTube and why it's the best platform to reach this audience'"
          />
        </div>

        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
            Try these example searches:
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {exampleQueries.map((example, index) => (
              <div
                key={index}
                onClick={() => handleQuerySubmit(example.query)}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-blue-500/50 group"
              >
                <div className={`p-3 bg-${example.color}-100 rounded-lg inline-block mb-4 group-hover:bg-${example.color}-200 transition-colors`}>
                  <example.icon className={`h-6 w-6 text-${example.color}-600`} />
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{example.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  "{example.query}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Workflow Steps */}
        <div className="max-w-4xl mx-auto mt-16 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl p-8 border border-slate-200">
          <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">How it works</h3>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
                1
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Search</h4>
              <p className="text-sm text-slate-600">Describe what you're looking for in natural language</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
                2
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Select</h4>
              <p className="text-sm text-slate-600">Choose from AI-suggested presentations and slides</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
                3
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Arrange</h4>
              <p className="text-sm text-slate-600">AI creates a narrative flow with talk tracks</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
                4
              </div>
              <h4 className="font-semibold text-slate-800 mb-2">Export</h4>
              <p className="text-sm text-slate-600">Download your new PowerPoint presentation</p>
            </div>
          </div>
        </div>
      </>
    );
  };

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
                  <BreadcrumbPage>Search</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-6 pt-0">
          {renderContent()}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}