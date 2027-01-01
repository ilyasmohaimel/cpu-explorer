import { useEffect, useRef, useState } from "react";
import { RotateCcw, Download, Layers, Move } from "lucide-react";
import { createScene } from "./scene.js";
export default function ModelViewer({
  view,
  setView,
  selected,
  onSelect,
  active,
  running,
}) {
  const host = useRef(null),
    api = useRef(null);
  const [error, setError] = useState(""),
    [labels, setLabels] = useState(true),
    [explode, setExplode] = useState(0),
    [exporting, setExporting] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    try {
      api.current = createScene(host.current, { onSelect, onError: setError });
    } catch (e) {
      console.error(e);
      setError(
        "3D rendering is unavailable in this browser. Enable hardware acceleration and reload. You can still use the component guide and instruction lab.",
      );
    }
    return () => api.current?.dispose();
  }, []);
  useEffect(() => {
    api.current?.update({ view, selected, active, running, explode, labels });
  }, [view, selected, active, running, explode, labels]);
  async function exportModel() {
    setExporting(true);
    setStatus("");
    try {
      await api.current.exportModel();
      setStatus("3D model exported as GLB.");
    } catch (e) {
      console.error(e);
      setStatus(
        "Export could not finish. Try resetting the view and export again.",
      );
    } finally {
      setExporting(false);
    }
  }
  return (
    <section className="viewer" aria-label="3D CPU workbench">
      <div className="viewer-toolbar">
        <div className="view-tabs" role="group" aria-label="Model view">
          {[
            ["package", "Package"],
            ["die", "Silicon die"],
            ["core", "Inside a core"],
          ].map(([id, title]) => (
            <button
              key={id}
              aria-pressed={view === id}
              className={view === id ? "selected" : ""}
              onClick={() => {
                setView(id);
                setStatus("");
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="camera-actions">
          <button
            className="surface-button"
            aria-label="Reset view"
            title="Reset camera position"
            onClick={() => api.current?.reset()}
          >
            <RotateCcw size={15} />
            <span>Reset view</span>
          </button>
          <button
            className="surface-button"
            aria-label="Export 3D"
            disabled={exporting || !!error}
            onClick={exportModel}
          >
            <Download size={15} />
            <span>{exporting ? "Exporting…" : "Export 3D"}</span>
          </button>
        </div>
      </div>
      <div ref={host} className="model-host" data-testid="model-canvas" />
      {error && (
        <div className="render-error" role="alert">
          {error}
        </div>
      )}
      {view === "core" && (
        <div className="core-caption">
          Core 0 <span>Functional blocks, enlarged</span>
        </div>
      )}
      <div className="viewer-bottom">
        <span className="orbit-help">
          <Move size={13} /> Drag to orbit · Scroll to zoom · Click to inspect
        </span>
        <div className="model-settings">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={labels}
              onChange={(e) => setLabels(e.target.checked)}
            />{" "}
            Labels
          </label>
          <label className="explode">
            <Layers size={14} />
            <span>Explode layers</span>
            <input
              aria-label="Explode layers"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={explode}
              disabled={view === "core"}
              onChange={(e) => setExplode(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
      <div className="export-status" aria-live="polite">
        {status}
      </div>
    </section>
  );
}
