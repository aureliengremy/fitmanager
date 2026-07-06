// Prototypes Page - Design exploration and inspiration
// This page showcases the validated designs for FitManager v2

import { lazy, Suspense, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Lazy so the design prototypes never enter the main bundle.
const DashboardPro = lazy(() => import('./prototypes/DashboardPro'));
const DarkCharcoal = lazy(() => import('./prototypes/DarkCharcoal'));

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
                <Suspense fallback={<LoadingSpinner />}>
                  <p.component />
                </Suspense>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
