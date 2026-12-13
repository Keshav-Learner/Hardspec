import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  FlaskConical,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import type { HardwareSpecimen, VerificationStatus, WorkbenchViewMode } from '../types/hardware';

interface IdentificationResultsPanelProps {
  specimen: HardwareSpecimen;
  viewMode: WorkbenchViewMode;
  hasUserImage: boolean;
  onRestoreDemo: () => void;
}

const VERIFICATION_META: Record<
  VerificationStatus,
  { label: string; textClass: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: 'Verified Model',
    textClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  partial: {
    label: 'Partial Identification',
    textClass: 'text-amber-700',
    Icon: AlertTriangle,
  },
  unverified: {
    label: 'Unverified Identification',
    textClass: 'text-amber-700',
    Icon: HelpCircle,
  },
};

export function IdentificationResultsPanel({
  specimen,
  viewMode,
  hasUserImage,
  onRestoreDemo,
}: IdentificationResultsPanelProps) {
  const statusMeta = VERIFICATION_META[specimen.verificationStatus];
  const StatusIcon = statusMeta.Icon;

  return (
    <section
      id="results-panel"
      aria-labelledby="results-panel-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      {/* Clear Demonstration vs Live Analysis Distinction */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <FlaskConical className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-900">Demonstration Example</strong>
            <span aria-hidden="true"> · </span>
            <span>
              {hasUserImage
                ? 'Static sample data (your uploaded photo has not been analyzed by AI yet)'
                : 'Sample identification data (not generated from an uploaded photo)'}
            </span>
          </span>
        </div>

        {viewMode === 'populated' && (
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${statusMeta.textClass}`}
          >
            <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </div>
        )}
      </div>

      {/* Loading Skeleton State */}
      {viewMode === 'loading' && (
        <div aria-label="Loading identification dossier" className="mt-5 space-y-5 animate-pulse">
          <div className="space-y-2">
            <div className="h-3.5 w-48 rounded bg-slate-200" />
            <div className="h-7 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-200" />
          </div>
          <div className="h-16 w-full rounded-lg bg-slate-100" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-14 rounded-lg border border-slate-200 bg-slate-50" />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {viewMode === 'empty' && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="results-panel-heading" className="mt-3 font-display text-base font-semibold text-slate-900">
            Ready to identify hardware
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
            Once a photograph is analyzed, verified specifications, ports, compatibility notes, and
            source references appear here. You can also load a demonstration example.
          </p>
          <button
            type="button"
            onClick={onRestoreDemo}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            View Sample Result
          </button>
        </div>
      )}

      {/* Error State */}
      {viewMode === 'error' && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-rose-200 bg-rose-50/40 px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="results-panel-heading" className="mt-3 font-display text-base font-semibold text-slate-900">
            Identification could not be completed
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
            When markings are unreadable or product records cannot be verified, HardSpec surfaces a
            clear notice rather than guessing model details.
          </p>
          <button
            type="button"
            onClick={onRestoreDemo}
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore Sample Result</span>
          </button>
        </div>
      )}

      {/* Populated Hardware Dossier */}
      {viewMode === 'populated' && (
        <div className="mt-5 space-y-6">
          {/* Identity Header (Zero-pill unboxed metadata line + balanced heading) */}
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{specimen.category}</span>
              <span aria-hidden="true">·</span>
              <span>{specimen.subCategory}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {specimen.partNumber ?? 'Part number unavailable'}
              </span>
            </div>

            <h2
              id="results-panel-heading"
              className="mt-2 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl [text-wrap:balance]"
            >
              {specimen.model ?? 'Unidentified Hardware Device'}
            </h2>

            <dl className="mt-3 grid grid-cols-1 gap-3 border-y border-slate-200 py-3 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Manufacturer</dt>
                <dd
                  className={`mt-0.5 text-sm font-semibold ${
                    specimen.manufacturer ? 'text-slate-900' : 'text-amber-700'
                  }`}
                >
                  {specimen.manufacturer ?? 'Unconfirmed / Not Visible'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Hardware Category</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800">{specimen.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Evidence Status</dt>
                <dd className={`mt-0.5 text-sm font-medium ${statusMeta.textClass}`}>
                  {specimen.verificationStatus === 'verified'
                    ? 'Confirmed Match'
                    : 'Requires Label Verification'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Uncertainty Notice when device is unverified or partial */}
          {specimen.uncertaintyNote && (
            <div
              role="note"
              className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-950"
            >
              <div className="flex items-center gap-2 font-semibold text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>Verification Uncertainty Notice</span>
              </div>
              <p className="mt-1.5 text-amber-900">{specimen.uncertaintyNote}</p>
            </div>
          )}

          {/* Device Summary */}
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Visual & Functional Summary
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{specimen.summary}</p>
          </div>

          {/* Technical Specifications Matrix */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Technical Specifications
              </h3>
              <span className="text-xs text-slate-500">
                Missing or unconfirmed fields remain explicitly blank
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-2">
              {specimen.specifications.map((spec) => (
                <div key={spec.id} className="bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">{spec.label}</span>
                    {!spec.verified && (
                      <span className="text-[11px] font-medium text-amber-700 whitespace-nowrap shrink-0">
                        {spec.value ? 'Inferred' : 'Unverified'}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    {spec.value ? (
                      <>
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            spec.verified ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {spec.value}
                        </span>
                        {spec.unit && (
                          <span className="font-mono text-xs text-slate-500">{spec.unit}</span>
                        )}
                      </>
                    ) : (
                      <span className="font-mono text-xs text-slate-400">Not available</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ports & Connectivity + Compatibility */}
          <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Ports & Connectivity
              </h3>
              <ul className="mt-2.5 divide-y divide-slate-200 border-y border-slate-200">
                {specimen.portsAndConnectivity.map((port) => (
                  <li key={port.name} className="py-2.5 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-slate-900">{port.name}</span>
                      <span className="font-mono font-semibold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                        {port.quantity}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{port.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Compatibility & Source References
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                {specimen.compatibilityNotes.map((note, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-slate-200 pt-3">
                <p className="text-xs font-medium text-slate-700">Reference Sources</p>
                <ul className="mt-2 space-y-1.5">
                  {specimen.sourceReferences.map((source) => (
                    <li
                      key={source.title}
                      className="flex items-baseline justify-between gap-3 text-xs"
                    >
                      <span className="text-slate-700 truncate">{source.title}</span>
                      <span
                        className={`font-mono text-[11px] whitespace-nowrap shrink-0 ${
                          source.matchStatus === 'Matched'
                            ? 'text-emerald-700'
                            : source.matchStatus === 'Partial'
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {source.matchStatus}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
