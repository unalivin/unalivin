import { describe, expect, it } from "vitest";
import { getLogForgeDemoCopy } from "@data/demos";
import { getAllProjects } from "@data/projects";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import { getProjectCover } from "@pages/projects/covers/coverRegistry";
import { getProjectDemo } from "@pages/projects/demos/demoRegistry";

const LOGFORGE_ID = 62;

describe("LogForge-SIEM work in progress entry", () => {
   it("is listed as a work in progress with a cover and a demo", () => {
      const project = getAllProjects().find((item) => item.id === LOGFORGE_ID);
      expect(project?.status).toBe("wip");
      expect(project?.title).toBe("LogForge-SIEM");
      expect(getProjectCover(LOGFORGE_ID)).toBeDefined();
      expect(getProjectDemo(LOGFORGE_ID)?.label).toBeTruthy();
   });

   it("states the implementation language in the details", () => {
      const project = getAllProjects().find((item) => item.id === LOGFORGE_ID);
      expect(project?.language).toBe("Rust");
      const copy = getSectionCopy("projects").modal.written_in;
      expect(fillTemplate(copy, { language: project?.language })).toBe(
         "Written in Rust",
      );
   });

   it("walks one log line through the six stages in order", () => {
      const { stages } = getLogForgeDemoCopy();
      expect(stages.map((stage) => stage.id)).toEqual([
         "ingest",
         "parse",
         "protect",
         "store",
         "detect",
         "respond",
      ]);
      for (const stage of stages) {
         expect(stage.lines.length).toBeGreaterThan(0);
      }
   });
});
