// Prototypes Page - Design exploration and inspiration
// This page showcases the validated designs for FitManager v2

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Import prototype components
import DashboardPro from './prototypes/DashboardPro';
import DarkCharcoal from './prototypes/DarkCharcoal';

export default function Prototypes() {
  const [activeTab, setActiveTab] = useState('1');

  const prototypes = [
    { id: '1', name: 'Light Mode (Orange)', component: DashboardPro },
    { id: '2', name: 'Dark Mode (Charcoal)', component: DarkCharcoal },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">FitManager - Validated Designs</h1>
          <p className="text-muted-foreground">Light &amp; Dark modes with orange primary color</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-2 w-full max-w-md mb-6">
            {prototypes.map((p) => (
              <TabsTrigger key={p.id} value={p.id} className="text-sm">
                {p.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {prototypes.map((p) => (
            <TabsContent key={p.id} value={p.id} className="mt-0">
              <div className="border rounded-lg min-h-[600px] bg-background">
                <p.component />
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
