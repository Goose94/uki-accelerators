"use client";

import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map as MapIcon,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react";
import type * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

// AI Slide Deck Builder data
const data = {
  user: {
    name: "User",
    email: "user@example.com",
    avatar: "/avatars/user.jpg",
  },
  teams: [
    {
      name: "AI Plays Builder",
      logo: GalleryVerticalEnd,
      plan: "Pro",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/dashboard",
        },
        {
          title: "Recent Presentations",
          url: "/dashboard/recent",
        },
        {
          title: "Analytics",
          url: "/dashboard/analytics",
        },
      ],
    },
    {
      title: "Slide Library",
      url: "/library",
      icon: BookOpen,
      items: [
        {
          title: "All Presentations",
          url: "/library",
        },
        {
          title: "Upload New",
          url: "/upload",
        },
        {
          title: "Categories",
          url: "/library/categories",
        },
        {
          title: "Search",
          url: "/search",
        },
      ],
    },
    {
      title: "Builder",
      url: "/builder",
      icon: Bot,
      items: [
        {
          title: "New Presentation",
          url: "/builder/new",
        },
        {
          title: "Drafts",
          url: "/builder/drafts",
        },
        {
          title: "Templates",
          url: "/builder/templates",
        },
      ],
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "/settings",
        },
        {
          title: "AI Preferences",
          url: "/settings/ai",
        },
        {
          title: "Export Options",
          url: "/settings/export",
        },
        {
          title: "Account",
          url: "/settings/account",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Q4 Marketing Deck",
      url: "/builder/q4-marketing",
      icon: PieChart,
    },
    {
      name: "Product Launch",
      url: "/builder/product-launch",
      icon: Frame,
    },
    {
      name: "Sales Training",
      url: "/builder/sales-training",
      icon: MapIcon,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
