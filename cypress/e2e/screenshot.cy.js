/// <reference types="cypress" />

// Screenshot button: the blocks as SVG (with inline styles, so it looks like
// the workspace) or as transparent PNG; in doc mode single blocks can be
// downloaded from the context menu
describe("Screenshot", () => {
  const downloads = Cypress.config("downloadsFolder");

  const loadProject = (query) => {
    cy.visit(`/${query}`);
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.fixture("screenshot.xml").then((xml) => {
      cy.get("#open-blocks").selectFile(
        {
          contents: Cypress.Buffer.from(xml),
          fileName: "screenshot.xml",
          mimeType: "text/xml",
        },
        { force: true },
      );
    });
    cy.get("button").contains("Bestätigen").click();
    cy.get(".blocklyText").contains("Display initialisieren").should("exist");
  };

  // Blockly writes spaces in block texts as non-breaking spaces
  const readSvg = (file) =>
    cy
      .readFile(`${downloads}/${file}`, { timeout: 10000 })
      .then((svg) => svg.replace(/\u00a0/g, " "));

  // the file name is the project name, shown in the active tab
  const projectName = () =>
    cy
      .get('[data-testid="workspace-tab"][aria-selected="true"]')
      .find('[data-testid="workspace-tab-name"]')
      .invoke("text")
      // like detectWhitespacesAndReturnReadableResult
      .then((name) =>
        name.trim().replace(/\s+(.)/g, (_, letter) => letter.toUpperCase()),
      );

  const openMenu = () =>
    cy.get('button[aria-label="Screenshot erstellen"]').click();

  it("[Screenshot] downloads the blocks as SVG with inline styles", () => {
    loadProject("");
    openMenu();
    cy.get("#screenshot-menu").contains("Als SVG herunterladen").click();
    projectName()
      .then((name) => readSvg(`${name}.svg`))
      .then((svg) => {
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        expect(doc.querySelector("parsererror")).to.equal(null);
        const root = doc.documentElement;
        expect(Number(root.getAttribute("width"))).to.be.greaterThan(100);
        expect(Number(root.getAttribute("height"))).to.be.greaterThan(100);
        // styles are inline, not copied from Blockly's stylesheets
        expect(doc.querySelector("style")).to.equal(null);
        const path = doc.querySelector(".blocklyPath");
        expect(path.getAttribute("style")).to.include("fill-opacity");
        const text = doc.querySelector(".blocklyText");
        expect(text.getAttribute("style")).to.include("font-size");
        expect(svg).to.include("Display initialisieren");
        expect(svg).to.include("Endlosschleife");
      });
  });

  it("[Screenshot] downloads the blocks as transparent PNG", () => {
    loadProject("");
    openMenu();
    cy.get("#screenshot-menu").contains("Als PNG herunterladen").click();
    projectName()
      .then((name) =>
        cy.readFile(`${downloads}/${name}.png`, "base64", { timeout: 10000 }),
      )
      .then((base64) => {
        const bytes = Cypress.Buffer.from(base64, "base64");
        // PNG signature and colour type 6 (RGBA) in the IHDR chunk
        expect(bytes.subarray(1, 4).toString()).to.equal("PNG");
        expect(bytes[25]).to.equal(6);
        // rendered at print resolution (4x)
        expect(bytes.readUInt32BE(16)).to.be.greaterThan(400);
      });
  });

  it("[Screenshot] downloads a single block in doc mode", () => {
    loadProject("?docMode=true");
    cy.get(".blocklyText")
      .contains("Zeige auf dem Display")
      .closest(".blocklyDraggable")
      .rightclick({ force: true });
    cy.get(".blocklyContextMenu")
      .contains("Block als SVG herunterladen")
      .click();
    readSvg("sensebox_display_show.svg").then((svg) => {
      expect(svg).to.include("Zeige auf dem Display");
      // without the blocks around and below it
      expect(svg).not.to.include("Endlosschleife");
      expect(svg).not.to.include("Display löschen");
    });

    cy.get(".blocklyText")
      .contains("Zeige auf dem Display")
      .closest(".blocklyDraggable")
      .rightclick({ force: true });
    cy.get(".blocklyContextMenu")
      .contains("Block als PNG herunterladen")
      .click();
    cy.readFile(`${downloads}/sensebox_display_show.png`, "base64", {
      timeout: 10000,
    }).should("have.length.greaterThan", 100);
  });
});
