import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategorySelect } from "@/components/CategorySelect";
import { renderWithProviders } from "@/test-utils/render";

describe("CategorySelect", () => {
  it("opens dropdown and calls onChange", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    renderWithProviders(
      <CategorySelect
        categories={[
          { id: 1, name: "Work", color: "#ff0000" },
          { id: 2, name: "Personal", color: "#00ff00" },
        ]}
        value={1}
        onChange={onChange}
      />
    );

    await user.click(screen.getByRole("button", { name: /work/i }));
    await user.click(screen.getByRole("button", { name: /personal/i }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});
