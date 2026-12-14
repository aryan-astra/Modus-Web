"use client";
import { useState } from "react";
import { ChartNoAxesColumn, PanelLeft } from "lucide-react";
import { Mark } from "./brand";

const groups = [
  [
    ["Response model", "See the model ChatGPT reports."],
    ["Context usage", "See reported tokens in Chat Activity."],
    ["Context warning", "Alert at 90% when usage and window are reported."],
  ],
  [
    ["Long-chat rendering", "Defer rendering offscreen turns."],
    ["Sidebar shortcuts", "Group tools and tighten chat spacing."],
    ["Chat selection", "Select chats to export, archive, or delete."],
    ["Group by date", "Add collapsible groups when ChatGPT reports dates."],
    ["Save transcripts", "Save opened chats locally for export."],
  ],
];

export function Settings() {
  const [page, show] = useState(0);
  const [off, set] = useState(["Save transcripts", "Context warning"]);
  return (
    <div className="popup">
      <strong>
        <Mark size={27} /> Modus
      </strong>
      <div role="group" aria-label="Settings preview">
        {["Activity", "Workspace"].map((title, i) => (
          <button key={title} aria-pressed={i === page} onClick={() => show(i)}>
            {i === 0 ? (
              <ChartNoAxesColumn size={17} />
            ) : (
              <PanelLeft size={17} />
            )}
            {title}
          </button>
        ))}
      </div>
      <div key={page}>
        {groups[page].map(([name, tip]) => (
          <button
            key={name}
            role="switch"
            aria-checked={!off.includes(name)}
            onClick={() =>
              set(
                off.includes(name)
                  ? off.filter((x) => x !== name)
                  : [...off, name],
              )
            }
          >
            <span>
              {name}
              <small>{tip}</small>
            </span>
            <i />
          </button>
        ))}
      </div>
    </div>
  );
}
