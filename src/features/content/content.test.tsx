import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { postPublic } from "@/features/auth/api/auth.api";
import * as marketplace from "@/features/marketplace/server";
import {
  servicesFromSections,
  DEFAULT_SERVICES,
} from "@/features/site-pages/pages/services-page";
import { PostList } from "./components/post-list";
import { PostView } from "./components/post-view";
import { VerifyForm } from "./components/verify-form";
import { NewsletterSignup } from "./newsletter-signup";
import {
  consumeNewsletterToken,
  normalizeCertificateId,
  verifyCertificate,
} from "./server";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/lib/api-url", () => ({
  getApiUrl: () => "https://api.example.com/api/v1",
}));
jest.mock("@/lib/recaptcha", () => ({
  recaptchaHeaders: jest.fn().mockResolvedValue({ "x-recaptcha-token": "tok" }),
}));
jest.mock("@/features/auth/api/auth.api", () => ({
  postPublic: jest.fn(),
  AuthApiError: class extends Error {},
}));
jest.mock("@/features/marketplace/server", () => ({
  publicGet: jest.fn(),
  PublicApiError: class PublicApiError extends Error {
    constructor(
      message: string,
      readonly status: number,
    ) {
      super(message);
    }
  },
}));
const publicGet = jest.mocked(marketplace.publicGet);
const post = jest.mocked(postPublic);

beforeEach(() => jest.clearAllMocks());

describe("PostList", () => {
  const page = {
    data: [
      {
        _id: "1",
        title: "Month-end tips",
        slug: "month-end-tips",
        type: "article" as const,
        excerpt: "Close faster",
        coverUrl: "http://insecure.example/x.png",
        category: "Guides",
      },
    ],
    meta: { page: 1, limit: 9, total: 20 },
  };

  it("links to the post, skips non-https images and paginates", () => {
    const { container } = render(
      <PostList page={page} basePath="/blog" emptyText="none" />,
    );
    expect(
      screen.getByRole("link", { name: "Month-end tips" }),
    ).toHaveAttribute("href", "/blog/month-end-tips");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/blog?page=2",
    );
  });

  it("shows the empty text", () => {
    render(
      <PostList
        page={{ data: [], meta: { page: 1, limit: 9, total: 0 } }}
        basePath="/resources"
        emptyText="No resources yet."
      />,
    );
    expect(screen.getByText("No resources yet.")).toBeInTheDocument();
  });
});

describe("PostView", () => {
  it("renders the body safely and offers the download for resources", () => {
    const { container } = render(
      <PostView
        post={{
          _id: "1",
          title: "Checklist </script>",
          slug: "c",
          type: "resource",
          resourceUrl: "https://files.example/c.pdf",
          body: "## Steps\n\n- one <script>alert(1)</script>",
          publishedAt: "2026-12-01T00:00:00.000Z",
        }}
      />,
    );
    expect(
      screen.getByRole("link", { name: "Download the resource" }),
    ).toHaveAttribute("href", "https://files.example/c.pdf");
    expect(
      screen.getByRole("heading", { level: 2, name: "Steps" }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("script").length).toBe(1); // only the JSON-LD block
    expect(
      container.querySelector('script[type="application/ld+json"]')?.innerHTML,
    ).not.toContain("</script>");
  });

  it("optimises covers from allowed hosts and offers share links", () => {
    const { container } = render(
      <PostView
        post={{
          _id: "2",
          title: "Close faster",
          slug: "close-faster",
          type: "article",
          coverUrl: "https://res.cloudinary.com/demo/cover.jpg",
          body: "Text",
        }}
      />,
    );
    expect(container.querySelector("img")?.getAttribute("src")).toContain(
      "/_next/image?url=https%3A%2F%2Fres.cloudinary.com",
    );
    expect(
      screen.getByRole("link", {
        name: "Share on LinkedIn (opens in new tab)",
      }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("/blog/close-faster")),
    );
  });
});

describe("NewsletterSignup", () => {
  it("subscribes with the reCAPTCHA header and tells the visitor to confirm", async () => {
    post.mockResolvedValue({});
    render(<NewsletterSignup />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: " ada@example.com " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(
        "/newsletter/subscribe",
        { email: "ada@example.com" },
        { "x-recaptcha-token": "tok" },
      ),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      /confirm your email/,
    );
  });

  it("shows an error message when the request fails", async () => {
    post.mockRejectedValue(new Error("boom"));
    render(<NewsletterSignup />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "a@b.co" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/try again/);
  });
});

describe("VerifyForm", () => {
  it("sends an upper-cased ID to the result page", () => {
    render(<VerifyForm />);
    fireEvent.change(screen.getByLabelText("Certificate ID"), {
      target: { value: " tbm-2026-ab12cd34 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(push).toHaveBeenCalledWith("/verify/TBM-2026-AB12CD34");
  });
});

describe("server helpers", () => {
  it("normalises and rejects malformed certificate IDs without calling the API", async () => {
    expect(normalizeCertificateId(" tbm-1 ")).toBe("TBM-1");
    expect(await verifyCertificate("../etc/passwd")).toEqual({ valid: false });
    expect(await verifyCertificate("%E0%A4%A")).toEqual({ valid: false });
    expect(publicGet).not.toHaveBeenCalled();
  });

  it("looks a good ID up without caching, and reports outages distinctly", async () => {
    publicGet.mockResolvedValueOnce({
      data: { valid: true, certificateID: "TBM-2026-AB12CD34" },
    } as never);
    expect(await verifyCertificate("tbm-2026-ab12cd34")).toMatchObject({
      valid: true,
    });
    expect(publicGet).toHaveBeenCalledWith(
      "/certificate/verify/TBM-2026-AB12CD34",
      {},
      0,
    );
    publicGet.mockRejectedValueOnce(new Error("down"));
    expect(await verifyCertificate("TBM-2026-AB12CD34")).toBe("unavailable");
  });

  it("only calls the newsletter endpoint for well-formed tokens", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as never;
    expect(
      await consumeNewsletterToken("confirm", "not a token!"),
    ).toMatchObject({ ok: false });
    expect(await consumeNewsletterToken("confirm", undefined)).toMatchObject({
      ok: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await consumeNewsletterToken("unsubscribe", "a".repeat(64))).toEqual(
      { ok: true },
    );
    expect(fetchMock.mock.calls[0][0]).toBe(
      `https://api.example.com/api/v1/newsletter/unsubscribe?token=${"a".repeat(64)}`,
    );
  });
});

describe("services content", () => {
  it("uses CMS items when published and the built-in copy otherwise", () => {
    expect(servicesFromSections(undefined).items).toEqual(DEFAULT_SERVICES);
    const cms = servicesFromSections([
      {
        key: "services",
        title: "What we do",
        description: "Intro",
        items: [
          { title: "Tax prep", description: "Ready for filing" },
          { title: "No description" },
        ],
      },
    ]);
    expect(cms).toEqual({
      heading: "What we do",
      intro: "Intro",
      items: [{ title: "Tax prep", description: "Ready for filing" }],
    });
  });
});
