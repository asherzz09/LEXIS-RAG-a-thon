"use client";

import React from "react";
import { AppShell } from "@/components/AppShell";
import { CopilotPanel } from "@/components/CopilotPanel";

export default function CopilotPage() {
  return (
    <AppShell>
      <div className="space-y-5 h-full flex flex-col">
        <div>
          <h1 className="text-2xl font-bold text-primary">Lexis — Campus Assistant</h1>
          <p className="text-sm text-muted mt-0.5">Your BST academic assistant · LangGraph + ChromaDB RAG</p>
        </div>
        <div className="flex-1 min-h-[540px]">
          <CopilotPanel />
        </div>
      </div>
    </AppShell>
  );
}
