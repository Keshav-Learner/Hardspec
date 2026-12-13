import { ArrowDownRight } from 'lucide-react';

interface HeroSectionProps {
  onStartInspection: () => void;
}

const CAPABILITY_PILLARS = [
  {
    index: '01',
    title: 'Visual & Label Recognition',
    detail: 'Designed to classify components from PCB silkscreens, shrouds, sockets, and port layouts.',
  },
  {
    index: '02',
    title: 'Evidence-First Verification',
    detail: 'Distinguishes confirmed manufacturer specifications from unverified visual observations.',
  },
  {
    index: '03',
    title: 'Broad Hardware Scope',
    detail: 'Structured for internal PC parts, desktop peripherals, networking gear, and adapters.',
  },
  {
    index: '04',
    title: '3D Structural Inspection',
    detail: 'Pairs specification dossiers with a staged GLB/glTF inspection viewport where assets exist.',
  },
];

export function HeroSection({ onStartInspection }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="border-b border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Universal Hardware Identification Platform
          </p>

          <h1
            id="hero-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12] [text-wrap:balance]"
          >
            Identify computer hardware and inspect specifications from a single photograph.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Upload a photo or capture a component to inspect its category, manufacturer, model,
            and technical specifications—with verified product data clearly separated from
            unconfirmed visual observations.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartInspection}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Identify Hardware</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#supported-hardware"
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
            >
              Supported Hardware
            </a>
          </div>
        </div>

        {/* Clean 4-column foundation strip separated by hairline borders */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITY_PILLARS.map((pillar) => (
            <div key={pillar.index} className="space-y-1.5">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums">
                  {pillar.index}
                </span>
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  {pillar.title}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
