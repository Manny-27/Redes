import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Rack, UserProgress, SavedProject } from "./model";
import { template, evaluation } from "./engine";
type State = {
  rack: Rack;
  past: Rack[];
  future: Rack[];
  projects: SavedProject[];
  progress: UserProgress;
  light: boolean;
  last: string;
  edit: (r: Rack) => void;
  step: (n: number) => void;
  mark: (key: string, event: string) => void;
  save: (r: Rack) => void;
};
export const useLab = create<State>()(
  persist(
    (set) => ({
      rack: template(),
      past: [],
      future: [],
      projects: [],
      light: false,
      last: "gabinete",
      progress: { done: [], events: [], exams: [], cards: {} },
      edit: (rack) =>
        set((s) => ({
          rack,
          past: [...s.past.slice(-39), s.rack],
          future: [],
        })),
      step: (n) =>
        set((s) =>
          n < 0
            ? s.past.length
              ? {
                  rack: s.past.at(-1)!,
                  past: s.past.slice(0, -1),
                  future: [s.rack, ...s.future],
                }
              : {}
            : s.future.length
              ? {
                  rack: s.future[0],
                  future: s.future.slice(1),
                  past: [...s.past, s.rack],
                }
              : {},
        ),
      mark: (key, event) =>
        set((s) => ({
          progress: {
            ...s.progress,
            done: [...new Set([...s.progress.done, key])],
            events: [
              new Date().toLocaleString("es") + " · " + event,
              ...s.progress.events,
            ].slice(0, 100),
          },
        })),
      save: (r) =>
        set((s) => ({
          projects: [
            { ...r, score: evaluation(r).score },
            ...s.projects.filter((p) => p.name !== r.name),
          ],
        })),
    }),
    {
      name: "racklab-v1",
      partialize: ({ rack, projects, progress, light, last }) => ({
        rack,
        projects,
        progress,
        light,
        last,
      }),
    },
  ),
);
export function go(id: string) {
  location.hash = id;
}
export function download(url: string, name: string) {
  let a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
