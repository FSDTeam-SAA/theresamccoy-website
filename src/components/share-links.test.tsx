import { fireEvent, render, screen } from "@testing-library/react";
import { ShareLinks, shareTargets } from "./share-links";

const URL_ = "https://tbm.example/blog/month-end?ref=a&b=c";

describe("ShareLinks", () => {
  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
  });

  it("encodes the URL and title into share intents opened safely in a new tab", () => {
    render(<ShareLinks url={URL_} title="Close & reconcile" />);
    const encoded = encodeURIComponent(URL_);
    const linkedIn = screen.getByRole("link", {
      name: "Share on LinkedIn (opens in new tab)",
    });
    expect(linkedIn).toHaveAttribute(
      "href",
      `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
    );
    expect(
      screen.getByRole("link", { name: "Share on X (opens in new tab)" }),
    ).toHaveAttribute(
      "href",
      `https://twitter.com/intent/tweet?url=${encoded}&text=Close%20%26%20reconcile`,
    );
    expect(
      screen.getByRole("link", {
        name: "Share on Facebook (opens in new tab)",
      }),
    ).toHaveAttribute(
      "href",
      `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
    );
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(shareTargets(URL_, "t")).toHaveLength(3);
  });

  it("copies the link and announces the result", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<ShareLinks url={URL_} title="t" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(
      await screen.findByText("Link copied to clipboard."),
    ).toHaveAttribute("role", "status");
    expect(writeText).toHaveBeenCalledWith(URL_);
  });

  it("explains what to do when the clipboard is unavailable", async () => {
    render(<ShareLinks url={URL_} title="t" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      /Couldn't copy the link/,
    );
  });
});
