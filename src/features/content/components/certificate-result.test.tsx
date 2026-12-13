import { render, screen } from "@testing-library/react";
import { CertificateResult } from "./certificate-result";
import type { CertificateCheck } from "../server";

jest.mock("@/features/marketplace/server", () => ({
  publicGet: jest.fn(),
  PublicApiError: class extends Error {},
}));
jest.mock("@/lib/api-url", () => ({ getApiUrl: () => "https://api.test" }));

const base = {
  valid: true as const,
  certificateID: "TBM-2026-AB12CD34",
  title: "Course certificate",
  holderName: "Ada Lovelace",
  courseName: "Payroll Basics",
  instructor: "Grace Hopper",
  issueDate: "2026-01-10T00:00:00.000Z",
};
const show = (result: CertificateCheck) =>
  render(<CertificateResult result={result} shownId="TBM-X" />);

describe("CertificateResult", () => {
  it("shows a valid certificate with its expiry", () => {
    show({
      ...base,
      status: "valid",
      expiresAt: "2028-03-05T00:00:00.000Z",
    });
    const box = screen.getByRole("status");
    expect(box).toHaveAttribute("data-status", "valid");
    expect(box).toHaveTextContent("Valid");
    expect(box).toHaveTextContent("Valid until March 5, 2028");
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
  });

  it("says a certificate without expiry does not expire", () => {
    show({ ...base, status: "valid", expiresAt: null });
    expect(screen.getByRole("status")).toHaveTextContent("Does not expire");
  });

  it("flags an expiring certificate as valid with its date", () => {
    show({
      ...base,
      status: "expiring",
      expiresAt: "2027-01-20T00:00:00.000Z",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Valid, expires January 20, 2027",
    );
  });

  it("shows an expired genuine certificate as amber, not as forged", () => {
    const { container } = show({
      ...base,
      status: "expired",
      expiresAt: "2026-06-01T00:00:00.000Z",
    });
    const box = screen.getByRole("status");
    expect(box).toHaveAttribute("data-status", "expired");
    expect(box).toHaveTextContent("Expired on June 1, 2026");
    expect(box).toHaveTextContent(
      "This credential was genuine but is no longer current",
    );
    expect(box.className).toContain("#fff7e6");
    expect(box.className).not.toContain("#effff1");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(container).not.toHaveTextContent("couldn’t verify");
  });

  it("labels track credentials and hides a null instructor", () => {
    show({
      ...base,
      kind: "track",
      status: "valid",
      expiresAt: null,
      courseName: "E-commerce Specialist",
      instructor: null,
    });
    expect(
      screen.getByText("Specialization track credential"),
    ).toBeInTheDocument();
    expect(screen.getByText("E-commerce Specialist")).toBeInTheDocument();
    expect(screen.queryByText("Instructor")).toBeNull();
  });

  it("keeps the not-found state as an alert", () => {
    show({ valid: false });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "No certificate matches TBM-X",
    );
  });
});
