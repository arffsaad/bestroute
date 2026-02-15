import SearchBox from '@/components/SearchBox';
import { MapPin, TrendingDown, Zap, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-8 max-w-xl">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-1.5 rounded-full mb-4">
          <MapPin className="w-4 h-4" />
          Transport Budget Optimizer for Malaysia
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-3">
          Find the <span className="text-primary">best route</span> for your budget
        </h1>
        <p className="text-muted text-sm md:text-base">
          Compare e-hailing, public transport, and mixed routes.
          Save RM 150-300 per month on your daily commute.
        </p>
      </div>

      {/* Search */}
      <SearchBox />

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 max-w-2xl w-full">
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-accent/10 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
            <TrendingDown className="w-5 h-5 text-accent" />
          </div>
          <h3 className="text-sm font-semibold mb-1">Save Money</h3>
          <p className="text-xs text-muted">Average RM 8-15 saved per trip using mixed routes</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-sm font-semibold mb-1">Compare All Options</h3>
          <p className="text-xs text-muted">Grab, InDrive, MyCar + LRT, MRT, Bus in one view</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-warning/10 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
            <ArrowRight className="w-5 h-5 text-warning" />
          </div>
          <h3 className="text-sm font-semibold mb-1">One-Tap Booking</h3>
          <p className="text-xs text-muted">Deep links open your preferred e-hailing app instantly</p>
        </div>
      </div>

      {/* Demo hint */}
      <p className="text-xs text-muted mt-8">
        Try: Bangsar → KLCC | Petaling Jaya → Bukit Bintang | KL Sentral → Mid Valley
      </p>
    </div>
  );
}
