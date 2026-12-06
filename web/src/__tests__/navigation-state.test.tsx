import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "../App";
import { CONTENT_SECTIONS } from "@/constants/sections";

vi.mock("@pages/about/About", () => ({
   default: () => <div>About section</div>,
}));
vi.mock("@pages/news/News", () => ({
   default: () => <div>News section</div>,
}));
vi.mock("@pages/experience/Experience", () => ({
   default: () => <div>Experience section</div>,
}));
vi.mock("@pages/education/Education", () => ({
   default: () => <div>Education section</div>,
}));
vi.mock("@pages/skill/Skill", () => ({
   default: () => <div>Skills section</div>,
}));
vi.mock("@pages/achievement/Achievement", () => ({
   default: () => <div>Achievements section</div>,
}));
vi.mock("@pages/services/Services", () => ({
   default: () => <div>Services section</div>,
}));
vi.mock("@pages/stats/Stats", () => ({
   default: () => <div>Stats section</div>,
}));
vi.mock("@components/layout/AmbientBackground", () => ({
   default: () => null,
}));
vi.mock("@components/layout/StackFieldBackdrop", () => ({
   default: () => null,
}));
vi.mock("@components/layout/Header/HeroStackField", () => ({
   default: () => null,
}));
vi.mock("@pages/projects/covers/ProjectCover", () => ({
   default: () => null,
}));
vi.mock("lenis/react", () => ({
   ReactLenis: ({ children }: { children?: React.ReactNode }) =>
      children ?? null,
   useLenis: () => undefined,
}));

const EMAIL_LINK = "Email: unalivin@proton.me";

describe("navigation and persistent UI state", () => {
   it("keeps the contact link available when motion changes", async () => {
      render(<App />);
      fireEvent.click(screen.getByRole("button", { name: "Contact Me" }));
      const email = await screen.findByRole(
         "link",
         { name: EMAIL_LINK },
         { timeout: 5000 },
      );
      expect(email.getAttribute("href")).toBe("mailto:unalivin@proton.me");
      for (const mode of ["reduced", "full"]) {
         const toggle = screen.getByRole("button", { name: /^Motion mode:/ });
         fireEvent.click(toggle);
         await waitFor(() =>
            expect(document.documentElement.dataset.motion).toBe(mode),
         );
         expect(email.isConnected).toBe(true);
      }
   }, 15_000);

   it("preserves the real project filter when motion changes", async () => {
      render(<App />);
      fireEvent.click(
         screen.getByRole("button", { name: "Navigate to Projects" }),
      );
      const all = await screen.findByRole(
         "button",
         { name: /^All \(\d+ projects?\)$/ },
         { timeout: 5000 },
      );
      fireEvent.click(all);
      fireEvent.click(screen.getByRole("button", { name: /^Motion mode:/ }));
      await waitFor(() =>
         expect(document.documentElement.dataset.motion).toBe("reduced"),
      );
      expect(all.isConnected).toBe(true);
      expect(all.getAttribute("aria-pressed")).toBe("true");
      expect(globalThis.location.hash).toBe("#projects");
   });

   it("loads and focuses a direct contact link after preceding sections mount", async () => {
      globalThis.history.replaceState(null, "", "/#contact");
      render(<App />);
      await screen.findByRole("link", { name: EMAIL_LINK }, { timeout: 5000 });
      await waitFor(() =>
         expect(document.activeElement).toBe(
            document.getElementById("contact"),
         ),
      );
      expect(document.querySelectorAll("[data-section-ready]")).toHaveLength(
         CONTENT_SECTIONS.length,
      );
      expect(
         vi.mocked(HTMLElement.prototype.scrollIntoView).mock.contexts,
      ).toContain(document.getElementById("contact"));
      expect(globalThis.scrollTo).not.toHaveBeenCalledWith(0, 0);
   });

   it("handles browser history navigation without reloading the application", async () => {
      render(<App />);
      globalThis.history.pushState(null, "", "#contact");
      fireEvent.popState(window);
      const email = await screen.findByRole(
         "link",
         { name: EMAIL_LINK },
         { timeout: 5000 },
      );

      globalThis.history.replaceState(null, "", "#hero");
      fireEvent.popState(window);
      await waitFor(() =>
         expect(document.activeElement).toBe(document.getElementById("hero")),
      );
      expect(email.isConnected).toBe(true);
   });
});
