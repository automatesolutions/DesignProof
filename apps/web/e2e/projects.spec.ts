import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, expectNoHorizontalScroll, setTheme } from "./helpers";

const project = "/app/projects/power-board-rev-c";
const notice =
  /DesignProof suggests standards and clauses to check\. It is not a certification body\./;

for (const theme of ["light", "dark"] as const) {
  test.describe(`project screens (${theme})`, () => {
    test.beforeEach(async ({ page }) => setTheme(page, theme));

    for (const [path, heading] of [
      ["", "Power board Rev C"],
      ["/standards", "Standards"],
      ["/review", "Design review"],
      ["/parts", "Parts approval"],
      ["/evaluations", "Evaluation plan"],
    ] as const) {
      test(`${heading} renders with no axe violations`, async ({ page }) => {
        await page.goto(`${project}${path}`);
        await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
        await expect(page.getByText("Demo data").filter({ visible: true }).first()).toBeVisible();
        await expectNoHorizontalScroll(page);
        await expectNoAxeViolations(page);
      });
    }

    test("projects list renders with no axe violations", async ({ page }) => {
      await page.goto("/app/projects");
      await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
      await expect(page.getByRole("link", { name: /Power board Rev C/ })).toBeVisible();
      await expectNoHorizontalScroll(page);
      await expectNoAxeViolations(page);
    });
  });
}

test("standards: mark, explain, expand clauses and add a standard", async ({ page }) => {
  await page.goto(`${project}/standards`);
  await expect(page.getByText(notice).first()).toBeVisible();

  const lvd = page.getByRole("group", { name: "Applicability of CE LVD" });
  await lvd.locator("label", { hasText: "Not applicable" }).click();
  await expect(lvd.getByRole("radio", { name: "Not applicable" })).toBeChecked();
  await expect(lvd.getByText("Suggested: Applicable")).toBeVisible();

  await page.getByRole("button", { name: /clause checks for IEC 61010-1/ }).click();
  await expect(page.getByText("Insulation requirements", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Finding F-109" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Dielectric withstand" })).toBeVisible();

  await page.getByLabel("Add a standard by name").fill("IEC 61326-1");
  await page.getByRole("button", { name: "Add standard" }).click();
  await expect(
    page.getByRole("button", { name: "No clause mapped yet for IEC 61326-1" }),
  ).toBeVisible();

  // The choice survives a reload in the same tab.
  await page.reload();
  await expect(
    page.getByRole("group", { name: "Applicability of CE LVD" }).getByRole("radio", {
      name: "Not applicable",
    }),
  ).toBeChecked();
});

test("a new project starts on its suggested standards", async ({ page }) => {
  await page.goto("/app/projects");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText("Enter a project name.")).toBeVisible();
  await page.getByLabel("Project name (required)").fill("Infusion pump controller");
  await page.getByLabel("Product category").selectOption("medical");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/app\/projects\/infusion-pump-controller\/standards$/);
  await expect(page.getByText("Higher risk.", { exact: false }).first()).toBeVisible();
  await expect(
    page
      .getByRole("group", { name: "Applicability of IEC 60601-1" })
      .getByRole("radio", { name: "Applicable", exact: true }),
  ).toBeChecked();
  await expect(page.getByLabel("Current project").first()).toHaveValue("infusion-pump-controller");
});

test("review: read a finding, waive it with a reason, then reopen it", async ({ page }) => {
  await page.goto(`${project}/review`);
  await expect(page.getByRole("img", { name: /Sheet 1, power input/ })).toBeVisible();
  await expect(page.getByText(notice).first()).toBeVisible();

  const list = page.getByRole("list", { name: "Findings for this artifact" });
  await list.getByRole("button", { name: /J1 is Obsolete/ }).click();
  const detail = page.getByRole("article", { name: "J1 is Obsolete with no alternate on file" });
  await expect(detail.getByText("No clause mapped yet")).toBeVisible();

  await detail.getByRole("button", { name: "Waive finding" }).click();
  const save = detail.getByRole("button", { name: "Save waiver" });
  await expect(save).toBeDisabled();
  await detail.getByLabel("Reason for the waiver (required)").fill("J1 is replaced in Rev D.");
  await save.click();
  await expect(detail.getByText("J1 is replaced in Rev D.")).toBeVisible();
  await expect(list.getByRole("button", { name: /J1 is Obsolete/ })).toContainText("Waived");

  await detail.getByRole("button", { name: "Reopen finding" }).click();
  await expect(list.getByRole("button", { name: /J1 is Obsolete/ })).toContainText("Open");

  // Pins jump to the finding; artifacts switch without losing the project.
  await page.getByRole("button", { name: /^Finding F-101, Warning/ }).click();
  await expect(
    page.getByRole("article", { name: "D2 surge rating not confirmed against the adapter" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Logger enclosure Rev A/ }).click();
  await expect(page).toHaveURL(/\/review\/enc-rev-a$/);
  await page
    .getByRole("group", { name: "Sheets" })
    .getByRole("button", { name: "Section A–A" })
    .click();
  await expect(page.getByRole("button", { name: /^Finding F-109/ })).toBeVisible();
});

test("parts approval: request, then the approver records a decision", async ({ page }) => {
  await page.goto(`${project}/parts`);
  await page.getByRole("button", { name: /SI2343CDS-T1-GE3.*open approval A-202/ }).click();
  const detail = page.getByRole("region", { name: "SI2343CDS-T1-GE3 for Q3" });
  await expect(detail.getByText("Checks to run")).toBeVisible();
  await detail.getByRole("button", { name: "Request approval" }).click();
  await expect(detail.getByText("Pending", { exact: true }).first()).toBeVisible();

  await detail.locator("label", { hasText: "Rejected" }).click();
  const record = detail.getByRole("button", { name: "Record decision" });
  await expect(record).toBeDisabled();
  await detail.getByLabel("Note (required)").fill("Vds headroom is fine; keep one second source.");
  await record.click();
  await expect(page.getByRole("heading", { name: /Rejected 2 approvals/ })).toBeVisible();
  await expect(detail.getByText(/Decided by/)).toBeVisible();
  await expectNoAxeViolations(page);
});

test("the comparison screen requests approval for the current project", async ({ page }) => {
  await page.goto("/app/parts");
  await page.getByRole("button", { name: "Load Power board Rev C, demo" }).click();
  await page
    .getByRole("group", { name: /Category for D2/ })
    .getByText("Electronic")
    .click();
  await page.getByRole("button", { name: "Create 11 parts" }).click();
  await page.getByRole("gridcell", { name: "Q3", exact: true }).dblclick();
  const section = page.getByRole("region", { name: "Approval for Power board Rev C" });
  await expect(
    section.getByRole("button", { name: "Approval requested for DMP2035U-7" }),
  ).toBeDisabled();
  await section.getByRole("button", { name: "Request approval for SI2343CDS-T1-GE3" }).click();
  await expect(
    section.getByRole("button", { name: "Approval requested for SI2343CDS-T1-GE3" }),
  ).toBeDisabled();
  await section.getByRole("link", { name: "Open approval board" }).click();
  await expect(page.getByRole("heading", { name: /Pending 2 approvals/ })).toBeVisible();
});

test("evaluations: suggestions with reasons, and an override with a reason", async ({ page }) => {
  await page.goto(`${project}/evaluations`);
  await expect(page.getByText(notice).first()).toBeVisible();
  const leakage = page.getByRole("row", { name: /Leakage current/ });
  await expect(leakage).toContainText("Not needed");
  await expect(leakage).toContainText("No linked standard is marked Applicable for this project.");

  const ip = page.getByRole("row", { name: /IP ingress/ });
  await ip.getByRole("button", { name: "Override IP ingress" }).click();
  await page.getByRole("radio", { name: "Needed", exact: true }).check();
  const save = page.getByRole("button", { name: "Save override" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Reason for the override (required)").fill("The customer asked for IP54.");
  await save.click();
  await expect(ip).toContainText("Override");
  await expect(ip).toContainText("The customer asked for IP54.");
  await expect(ip.getByRole("button", { name: "Accept not needed for IP ingress" })).toBeVisible();
});

test("the sidebar keeps the current project across sections", async ({ page, isMobile }) => {
  test.skip(isMobile, "The sidebar is a drawer below 1024 px");
  await page.goto(project);
  const nav = page.getByRole("navigation", { name: "Project" });
  await nav.getByRole("link", { name: "Standards" }).click();
  await expect(page).toHaveURL(new RegExp(`${project}/standards$`));
  await nav.getByRole("link", { name: "Design" }).click();
  await expect(page).toHaveURL(/\/app\/design$/);
  await nav.getByRole("link", { name: "Evaluations" }).click();
  await expect(page).toHaveURL(new RegExp(`${project}/evaluations$`));
  await expect(nav.getByRole("link", { name: "Evaluations" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await nav.getByRole("link", { name: "Review" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Design review" })).toBeVisible();
});

test("the command palette lists the project destinations", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard shortcut is for pointer layouts");
  await page.goto(project);
  await expect(page.getByRole("heading", { level: 1, name: "Power board Rev C" })).toBeVisible();
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Command palette" });
  for (const name of [
    "Standards map",
    "Design review",
    "Parts approval board",
    "Evaluation plan",
  ]) {
    await expect(palette.getByRole("option", { name })).toBeVisible();
  }
  await page.keyboard.type("evaluation");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`${project}/evaluations$`));
});

test("a theme saved under the old revuu key carries over once", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("revuu-theme", "dark");
      sessionStorage.setItem("seeded", "1");
    }
  });
  await page.goto("/app");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const keys = await page.evaluate(() => [
    localStorage.getItem("designproof-theme"),
    localStorage.getItem("revuu-theme"),
  ]);
  expect(keys).toEqual(["dark", null]);
});

test("AI routes stay in demo mode and call no model", async ({ request }) => {
  const design = await request.post("/api/design/runs", {
    data: {
      productCategoryId: "industrial-lab",
      title: "Logger",
      description: "Bench data logger.",
      specification: "12 V in.",
      outputs: ["document"],
      provider: "openai",
    },
  });
  expect(design.status()).toBe(200);
  const designBody = await design.json();
  expect(designBody).toMatchObject({ demo: true, modelCalled: false, run: { modelCalled: false } });

  const compare = await request.post("/api/parts/compare", {
    data: {
      category: "electronic",
      original: { mpn: "IRLML6402TRPBF", maker: "Infineon" },
      candidates: [{ mpn: "DMP2035U-7", maker: "Diodes Inc." }],
    },
  });
  expect(compare.status()).toBe(200);
  expect(await compare.json()).toMatchObject({ demo: true, modelCalled: false });
});
