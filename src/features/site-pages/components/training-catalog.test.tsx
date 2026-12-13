import { render, screen } from "@testing-library/react";
import * as marketplace from "@/features/marketplace/server";
import { SpecializationTracks, TrackList } from "./training-catalog";

jest.mock("@/features/marketplace/server", () => ({
  fetchCatalog: jest.fn(),
  fetchPlans: jest.fn(),
  fetchTracks: jest.fn(),
}));
jest.mock("@/features/marketplace/components/shared", () => ({
  Photo: () => null,
}));

const track = {
  _id: "t1",
  name: "E-commerce",
  description: "Sell online",
  photo: "https://res.cloudinary.com/demo/t.jpg",
  courseIds: [
    { _id: "c1", name: "Shopify Books", level: "Beginner" },
    { _id: "c2", name: "Inventory" },
  ],
};

describe("TrackList", () => {
  it("renders nothing for an empty list", () => {
    const { container } = render(<TrackList tracks={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows name, description, course names and a sign-up link", () => {
    render(<TrackList tracks={[track]} />);
    expect(
      screen.getByRole("heading", { name: "Specialization tracks" }),
    ).toBeInTheDocument();
    expect(screen.getByText("E-commerce")).toBeInTheDocument();
    expect(screen.getByText("Sell online")).toBeInTheDocument();
    expect(screen.getByText("2 courses")).toBeInTheDocument();
    expect(screen.getByText("Shopify Books (Beginner)")).toBeInTheDocument();
    expect(screen.getByText("Inventory")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Start the E-commerce track/ }),
    ).toHaveAttribute("href", "/signup");
  });

  it("only renders images from allowed hosts", () => {
    const { container, rerender } = render(<TrackList tracks={[track]} />);
    expect(container.querySelector("img")).not.toBeNull();
    rerender(
      <TrackList
        tracks={[{ ...track, photo: "https://evil.example/x.jpg" }]}
      />,
    );
    expect(container.querySelector("img")).toBeNull();
  });
});

describe("SpecializationTracks", () => {
  it("is hidden when the fetch fails soft to an empty list", async () => {
    jest.mocked(marketplace.fetchTracks).mockResolvedValue([]);
    const { container } = render(await SpecializationTracks());
    expect(container).toBeEmptyDOMElement();
  });

  it("lists fetched tracks", async () => {
    jest.mocked(marketplace.fetchTracks).mockResolvedValue([track]);
    render(await SpecializationTracks());
    expect(screen.getByText("E-commerce")).toBeInTheDocument();
  });
});
