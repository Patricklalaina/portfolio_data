import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import NotFound from '@/pages/not-found';
import { ThemeProvider } from './contexts/theme-context';
import { BackendGate } from './components/backend-gate';

import { Navbar } from './components/sections/Navbar';
import { Hero } from './components/sections/Hero';
import { Certifications } from './components/sections/Certifications';
import { Skills } from './components/sections/Skills';
import { Projects } from './components/sections/Projects';
import { Journey } from './components/sections/Journey';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/sections/Footer';
import { ChatWidget } from './components/sections/ChatWidget';

const queryClient = new QueryClient();

function Portfolio() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <Navbar />
      <main data-l="main" className="flex flex-col">
        <Hero />
        <Projects />
        <Certifications />
        <Journey />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Portfolio} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BackendGate title="Patrick Randriamanambola">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </BackendGate>
    </ThemeProvider>
  );
}

export default App;
