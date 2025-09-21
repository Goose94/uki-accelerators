import { render, screen } from "@testing-library/react";
import Page from "../(app)/dashboard/page";

test("Page", () => {
  render(<Page />);
  expect(screen.getByText("Overview")).toBeDefined();
});
