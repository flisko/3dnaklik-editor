// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { useEditorNotice } from "@/components/workplane/useEditorNotice";
import { aiRunActive, beginAiRun, forkAiNotice } from "@/lib/forkAiRunFlag";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ends: (() => void)[] = [];
const run = () => {
  const end = beginAiRun();
  ends.push(end);
  return end;
};
afterEach(() => {
  for (const end of ends.splice(0)) end();
});

describe("the AI run flag", () => {
  it("is on from a run's start to its end, and an end said twice ends only its own run", () => {
    expect(aiRunActive()).toBe(false);
    const endBuild = run();
    expect(aiRunActive()).toBe(true);
    const endMesh = run();
    endBuild();
    endBuild();
    // The other run still works in the design.
    expect(aiRunActive()).toBe(true);
    endMesh();
    expect(aiRunActive()).toBe(false);
  });
});

describe("the editor's notices during an AI run", () => {
  it("say AI for MCP only while a run is on", () => {
    expect(forkAiNotice("Shelf arm added by MCP")).toBe("Shelf arm added by MCP");
    expect(forkAiNotice("MCP grouped 5 objects")).toBe("MCP grouped 5 objects");
    const end = run();
    expect(forkAiNotice("Shelf arm added by MCP")).toBe("Shelf arm added by AI");
    expect(forkAiNotice("MCP grouped 5 objects")).toBe("AI grouped 5 objects");
    expect(forkAiNotice("Gusset dodal MCP")).toBe("Gusset dodal AI");
    expect(forkAiNotice("MCP je izdolbel objekt s stenami 2 mm")).toBe("AI je izdolbel objekt s stenami 2 mm");
    end();
    expect(forkAiNotice("Shelf arm added by MCP")).toBe("Shelf arm added by MCP");
  });

  it("leave every other word alone, MCP inside a name included", () => {
    run();
    expect(forkAiNotice("MCPU holder added by MCP")).toBe("MCPU holder added by AI");
    expect(forkAiNotice("Box added")).toBe("Box added");
    expect(forkAiNotice("mcp and XMCP and MCP2 stay")).toBe("mcp and XMCP and MCP2 stay");
    expect(forkAiNotice("")).toBe("");
  });

  it("are what the editor's status line shows (components/workplane/useEditorNotice.ts)", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root: Root = createRoot(host);
    let notice: ReturnType<typeof useEditorNotice> | null = null;
    function Probe() {
      notice = useEditorNotice();
      return null;
    }
    act(() => root.render(createElement(Probe)));
    const undo = { label: "Undo", run: () => undefined };
    act(() => notice!.setNotice("Shelf arm added by MCP", false, undo));
    expect(notice!.notice).toBe("Shelf arm added by MCP");
    const end = run();
    act(() => notice!.setNotice("Shelf arm added by MCP", false, undo));
    // The Undo stays with it.
    expect(notice!.notice).toBe("Shelf arm added by AI");
    expect(notice!.noticeAction).toBe(undo);
    end();
    act(() => notice!.setNotice("MCP grouped 5 objects"));
    expect(notice!.notice).toBe("MCP grouped 5 objects");
    act(() => root.unmount());
    host.remove();
  });
});
