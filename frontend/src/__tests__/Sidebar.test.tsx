import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Sidebar } from "@/components/Sidebar";
import { renderWithProviders } from "@/test-utils/render";

describe("Sidebar", () => {
  it("renders categories and triggers selection", async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();

    renderWithProviders(
      <Sidebar
        categories={[
          { id: 1, name: "Work", color: "#ff0000", note_count: 2 },
          { id: 2, name: "Personal", color: "#00ff00", note_count: 5 },
        ]}
        activeCategoryId={null}
        onSelect={onSelect}
        allCount={7}
      />
    );

    expect(screen.getByText("All categories")).toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByText("Personal")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /work/i }));
    expect(onSelect).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole("button", { name: /all categories/i }));
    expect(onSelect).toHaveBeenCalledWith(null);
  });
});
