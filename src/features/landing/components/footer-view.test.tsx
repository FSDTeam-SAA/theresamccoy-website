import { render, screen, within } from "@testing-library/react";
import { FooterView } from "./footer-view";

jest.mock("@/features/content/newsletter-signup", () => ({
  NewsletterSignup: () => null,
}));

describe("FooterView", () => {
  it("shows CMS contact details and real social links", () => {
    render(
      <FooterView
        contact={{
          details: {
            email: "hello@tbm.example",
            phone: "+1 308 555 0121",
            phoneHref: "tel:+13085550121",
            address: ["1 Main St", "Springfield"],
          },
          socials: [
            { platform: "LinkedIn", url: "https://linkedin.com/company/tbm" },
          ],
        }}
      />,
    );
    expect(
      screen.getByRole("link", { name: "hello@tbm.example" }),
    ).toHaveAttribute("href", "mailto:hello@tbm.example");
    expect(
      screen.getByRole("link", { name: "+1 308 555 0121" }),
    ).toHaveAttribute("href", "tel:+13085550121");
    expect(screen.getByText("Springfield")).toBeInTheDocument();
    const social = screen.getByRole("link", {
      name: "LinkedIn (opens in new tab)",
    });
    expect(social).toHaveAttribute("href", "https://linkedin.com/company/tbm");
    expect(social).toHaveAttribute("target", "_blank");
    expect(social).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      within(screen.getByRole("list", { name: "Social media" })).getAllByRole(
        "link",
      ),
    ).toHaveLength(1);
  });

  it("never shows placeholder contact data and links the legal pages and FAQ", () => {
    const { container } = render(
      <FooterView contact={{ details: {}, socials: [] }} />,
    );
    expect(container).not.toHaveTextContent(/example\.com|Thornridge|555-0121/);
    expect(screen.queryByRole("list", { name: "Social media" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Send us a message" }),
    ).toHaveAttribute("href", "/contact");
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy");
    expect(
      screen.getByRole("link", { name: "Terms of Service" }),
    ).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute(
      "href",
      "/faq",
    );
  });
});
