import type { ReactNode } from "react";

import { Protected } from "@/components/protected";

export default async function AppLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Protected>
      <div className="py-10">{children}</div>
    </Protected>
  );
}
