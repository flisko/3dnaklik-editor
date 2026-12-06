import { describe, expect, it } from "vitest";
import { resumeProjectId, withResumedProject } from "@/lib/resumeParam";

const projects = [
  { id: "older", updatedAt: 100 },
  { id: "latest", updatedAt: 300 },
  { id: "middle", updatedAt: 200 },
];
const params = (query: string) => new URLSearchParams(query);

describe("3DnaKlik fork: /?editor=1&resume=1 reopens the design worked on last", () => {
  it("picks the most recently changed design", () => {
    expect(resumeProjectId(params("editor=1&resume=1"), projects)).toBe("latest");
    expect(resumeProjectId(params("editor=1&resume=1&lang=sl"), projects)).toBe("latest");
  });

  it("leaves a first visit, with no design yet, to start a new one", () => {
    expect(resumeProjectId(params("editor=1&resume=1"), [])).toBeNull();
  });

  it("does nothing without resume=1, so a bare /?editor=1 still starts a new design as upstream", () => {
    expect(resumeProjectId(params("editor=1"), projects)).toBeNull();
    expect(resumeProjectId(params("editor=1&resume=0"), projects)).toBeNull();
    expect(resumeProjectId(params("resume=1"), projects)).toBeNull();
  });

  it("never overrides a design the address names", () => {
    expect(resumeProjectId(params("editor=1&resume=1&project=older"), projects)).toBeNull();
  });

  it("rewrites the address to the resumed design, as if the visitor had opened it", () => {
    const calls: string[] = [];
    const history = { replaceState: (_state: unknown, _title: string, url?: string | URL | null) => void calls.push(String(url)) };
    const next = withResumedProject(params("editor=1&resume=1&lang=sl"), projects, history);
    expect(next.get("project")).toBe("latest");
    expect(next.has("resume")).toBe(false);
    expect(calls).toEqual(["/?editor=1&lang=sl&project=latest"]);
  });

  it("leaves the address alone when there is nothing to resume", () => {
    const calls: string[] = [];
    const history = { replaceState: (_state: unknown, _title: string, url?: string | URL | null) => void calls.push(String(url)) };
    const first = params("editor=1&resume=1");
    expect(withResumedProject(first, [], history)).toBe(first);
    const named = params("editor=1&resume=1&project=older");
    expect(withResumedProject(named, projects, history)).toBe(named);
    expect(calls).toEqual([]);
  });
});
