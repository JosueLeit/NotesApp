import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PasswordInput from "@/components/PasswordInput";
import { renderWithProviders } from "@/test-utils/render";

describe("PasswordInput", () => {
  it("toggles between password and text", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PasswordInput value="secret" onChange={() => {}} />);

    const input = screen.getByPlaceholderText(/enter your password/i) as HTMLInputElement;
    expect(input.type).toBe("password");

    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(input.type).toBe("text");

    await user.click(screen.getByRole("button", { name: /hide password/i }));
    expect(input.type).toBe("password");
  });
});
