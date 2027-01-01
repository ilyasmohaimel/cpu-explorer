import { ArrowUpRight, ChevronRight } from "lucide-react";
import { components, colors, coreList, dieList, packageList } from "./data.js";
export default function Inspector({ selected, onSelect, view, setView }) {
  const info = components[selected] || components.core0;
  const list =
    view === "package"
      ? packageList
      : view === "core"
        ? coreList
        : selected.startsWith("core")
          ? coreList
          : dieList;
  return (
    <aside className="inspector" aria-label="Component inspector">
      <div className="inspector-heading">
        <span
          className="component-swatch"
          style={{ background: colors[info.role] }}
        />
        <span>
          {view === "package"
            ? "Physical layers"
            : view === "core"
              ? "Core architecture"
              : "On the silicon"}
        </span>
      </div>
      <h1>{info.name}</h1>
      <p className="inspector-subtitle">{info.subtitle}</p>
      <p className="component-description">{info.description}</p>
      {view === "die" && selected.startsWith("core") && (
        <button
          className="text-button"
          onClick={() => {
            setView("core");
            onSelect("fetch");
          }}
        >
          Explore inside Core 0 <ArrowUpRight size={16} />
        </button>
      )}
      <>
        {view === "die" && (
          <label className="die-selector">
            Inspect the die
            <select
              aria-label="Inspect a die component"
              value={dieList.includes(selected) ? selected : "core0"}
              onChange={(e) => onSelect(e.target.value)}
            >
              {dieList.map((id) => (
                <option value={id} key={id}>
                  {components[id].name}
                </option>
              ))}
            </select>
          </label>
        )}
      </>
      <div className="component-list" aria-label="Select a component">
        {list.map((id) => {
          const c = components[id];
          return (
            <button
              key={id}
              className={`component-row ${selected === id ? "active" : ""}`}
              onClick={() => {
                if (view === "die" && coreList.includes(id) && id !== "clock")
                  setView("core");
                onSelect(id);
              }}
              aria-pressed={selected === id}
            >
              <span
                className={`chip-thumbnail ${c.role}`}
                style={{ "--chip-color": colors[c.role] }}
              />
              <span>
                <strong>{c.name}</strong>
                <small>{c.subtitle}</small>
              </span>
              <ChevronRight size={14} />
            </button>
          );
        })}
      </div>
      <div className="component-details">
        <h2>A closer look</h2>
        <p>{info.details}</p>
        <dl>
          {info.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
