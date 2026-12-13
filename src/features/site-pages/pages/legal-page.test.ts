/** @jest-environment node */
import { fetchPageContent } from "@/features/marketplace/server";
import { legalMetadata } from "./legal-page";

jest.mock("@/features/marketplace/server", () => ({
  fetchPageContent: jest.fn(),
}));
// The page module imports the site shell; these tests only cover metadata.
jest.mock("../components/site-shell", () => ({ SiteShell: () => null }));
const content = jest.mocked(fetchPageContent);

beforeEach(() => content.mockReset());

describe("legal page metadata", () => {
  it("is indexable with the CMS heading once the body is published", async () => {
    content.mockResolvedValue({
      slug: "privacy",
      sections: [
        { key: "body", title: "Privacy Notice", description: "We keep..." },
      ],
    });
    const metadata = await legalMetadata("privacy");
    expect(content).toHaveBeenCalledWith("privacy");
    expect(metadata.title).toBe("Privacy Notice | The Bookkeepers Marketplace");
    expect(metadata.robots).toBeUndefined();
  });

  it("is kept out of search results while unpublished or unreachable", async () => {
    content.mockResolvedValue(null);
    const metadata = await legalMetadata("terms");
    expect(metadata.title).toBe(
      "Terms of Service | The Bookkeepers Marketplace",
    );
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});
