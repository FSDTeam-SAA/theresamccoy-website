import { fireEvent, render, screen } from "@testing-library/react";
import { MarketplaceBrowser } from "./marketplace-browser";
import { parseFilters } from "@/features/marketplace/lib/filters";
import type { BookkeeperPage } from "@/features/marketplace/types";

// The hero renders the site header, which reads the session.
jest.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
  signOut: jest.fn(),
}));

const replace = jest.fn();
const refresh = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
  usePathname: () => "/marketplace",
}));

const ID = "64b7f0f0f0f0f0f0f0f0f0f0";
const page = (over: Partial<BookkeeperPage> = {}): BookkeeperPage => ({
  data: [
    {
      _id: ID,
      userId: "u1",
      firstName: "Sarah",
      lastName: "Chen",
      city: "Sydney",
      state: "NSW",
      professionalTitle: "Senior Bookkeeper",
      hourlyRate: 85,
      yearsOfExperience: 8,
      availability: "Available now",
      xero: "Advanced",
    },
  ],
  meta: { page: 1, limit: 10, total: 1 },
  ...over,
});

beforeEach(() => jest.clearAllMocks());

it("renders real profiles and links to them by id", () => {
  render(<MarketplaceBrowser result={page()} filters={parseFilters({})} />);
  expect(screen.getByRole("link", { name: "View Profile" })).toHaveAttribute(
    "href",
    `/marketplace/${ID}`,
  );
  expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
  expect(screen.getByText("$85")).toBeInTheDocument();
  // No photo → initials, never someone else's stock image.
  expect(
    screen.getByRole("img", { name: "Sarah Chen (no photo)" }),
  ).toBeInTheDocument();
});

it("puts a filter change in the URL and resets to page 1", () => {
  render(
    <MarketplaceBrowser
      result={page()}
      filters={parseFilters({ page: "3" })}
    />,
  );
  fireEvent.click(
    screen.getByRole("radio", { name: "Healthcare & Allied Health" }),
  );
  expect(replace).toHaveBeenCalledWith("/marketplace?industry=Healthcare", {
    scroll: false,
  });
});

it("resets all filters by clearing the URL", () => {
  render(
    <MarketplaceBrowser
      result={page({ data: [], meta: { page: 1, limit: 10, total: 0 } })}
      filters={parseFilters({ software: "xero" })}
    />,
  );
  expect(
    screen.getByText("No professionals match your filters."),
  ).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole("button", { name: "Reset Filters" })[0]);
  expect(replace).toHaveBeenCalledWith("/marketplace", { scroll: false });
});

it("shows an honest empty state with no filters and an error state on failure", () => {
  const empty = page({ data: [], meta: { page: 1, limit: 10, total: 0 } });
  const { rerender } = render(
    <MarketplaceBrowser result={empty} filters={parseFilters({})} />,
  );
  expect(
    screen.getByText("No professionals are listed yet."),
  ).toBeInTheDocument();
  rerender(
    <MarketplaceBrowser result={empty} filters={parseFilters({})} failed />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(refresh).toHaveBeenCalled();
  expect(
    screen.queryByText("No professionals are listed yet."),
  ).not.toBeInTheDocument();
});

it("pages through results", () => {
  render(
    <MarketplaceBrowser
      result={page({ meta: { page: 1, limit: 10, total: 25 } })}
      filters={parseFilters({})}
    />,
  );
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next →" }));
  expect(replace).toHaveBeenCalledWith("/marketplace?page=2", {
    scroll: false,
  });
});
