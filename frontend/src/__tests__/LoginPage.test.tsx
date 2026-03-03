import { screen } from "@testing-library/react";
import { waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/login/page";
import { renderWithProviders } from "@/test-utils/render";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    // minimal fetch mock for api calls
    global.fetch = jest.fn(async () => {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as any;
  });

  it("submits login when email/password present", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), "a@b.com");
    await user.type(screen.getByLabelText(/password/i, { selector: "input" }), "pass12345");

    await user.click(screen.getByRole("button", { name: /login/i }));
    
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });
});
