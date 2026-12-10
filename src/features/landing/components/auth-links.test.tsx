import { fireEvent, render, screen } from "@testing-library/react";
import { signOut, useSession } from "next-auth/react";
import { AuthLinks } from "./auth-links";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  process.env.NEXT_PUBLIC_BOOKKEEPER_DASHBOARD_URL =
    "https://bookkeeper.example.com";
});

it("shows Sign In to guests and while the session loads", () => {
  for (const status of ["unauthenticated", "loading"] as const) {
    jest
      .mocked(useSession)
      .mockReturnValue({ data: null, status } as ReturnType<typeof useSession>);
    const { unmount } = render(<AuthLinks />);
    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );
    unmount();
  }
});

it("shows Sign In again when the session has ended", () => {
  jest.mocked(useSession).mockReturnValue({
    data: { user: { role: "bookkeeper" }, error: "RefreshAccessTokenError" },
    status: "authenticated",
  } as unknown as ReturnType<typeof useSession>);
  render(<AuthLinks />);
  expect(screen.getByRole("link", { name: "Sign In" })).toBeInTheDocument();
});

it("offers the role's dashboard and sign out when signed in", () => {
  jest.mocked(useSession).mockReturnValue({
    data: { user: { role: "bookkeeper" } },
    status: "authenticated",
  } as unknown as ReturnType<typeof useSession>);
  render(<AuthLinks />);
  // The target app comes from NEXT_PUBLIC_BOOKKEEPER_DASHBOARD_URL (read at import).
  expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
    "href",
    expect.stringMatching(/^https?:\/\/.+\/dashboard$/),
  );
  fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));
  expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/" });
});
