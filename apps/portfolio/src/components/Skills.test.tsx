import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Skills from "./Skills";
import type { ResumeBasicInfo, SharedSkills } from "../types";

describe("Skills", () => {
  const basicInfo: ResumeBasicInfo = {
    description_header: "Header",
    description: "Description",
    section_name: {
      about: "About",
      projects: "Projects",
      skills: "Skills",
      experience: "Experience"
    }
  };

  const sharedSkills: SharedSkills = {
    icons: ["TypeScript", "Next.js", "Java", "MySQL", "GraphQL", "AWS"].map(name => ({
      name,
      class: "devicon-plain",
      level: ""
    }))
  };

  const expectFilterToShow = async (category: string, names: string[]) => {
    fireEvent.click(screen.getByRole("button", { name: category }));
    await waitFor(() =>
      expect(screen.getAllByRole("listitem").map(item => item.textContent)).toEqual(names)
    );
  };

  it("places every skill under a category filter", async () => {
    render(<Skills sharedSkills={sharedSkills} resumeBasicInfo={basicInfo} />);

    await expectFilterToShow("Frontend", ["TypeScript", "Next.js"]);
    await expectFilterToShow("Backend", ["Java", "MySQL", "GraphQL"]);
    await expectFilterToShow("Cloud", ["AWS"]);
  });

  it("keeps pills at their natural height when a filter fits on one row", () => {
    render(<Skills sharedSkills={sharedSkills} resumeBasicInfo={basicInfo} />);

    const list = screen.getByRole("list");
    expect(list).toHaveClass("content-start", "items-start");
  });
});
