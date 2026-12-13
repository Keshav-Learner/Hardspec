export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-sm font-bold text-slate-900">HardSpec</span>
          <span aria-hidden="true">·</span>
          <span>Universal Hardware Identification Platform</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a href="#workbench" className="hover:text-slate-900 hover:underline">
            Workbench
          </a>
          <a href="#results-panel" className="hover:text-slate-900 hover:underline">
            Results
          </a>
          <a href="#threed-stage" className="hover:text-slate-900 hover:underline">
            3D Viewer
          </a>
          <a href="#supported-hardware" className="hover:text-slate-900 hover:underline">
            Supported Hardware
          </a>
        </div>
      </div>
    </footer>
  );
}
