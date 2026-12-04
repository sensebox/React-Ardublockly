/// <reference types="cypress" />

// ?docMode=true: single blocks stay enabled and can be copied as XML for
// documentation pages (see docs/embedding)
describe("Doc mode", () => {
  const loadProject = (query) => {
    cy.visit(`/${query}`);
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.fixture("doc-mode.xml").then((xml) => {
      cy.get("#open-blocks").selectFile(
        {
          contents: Cypress.Buffer.from(xml),
          fileName: "doc-mode.xml",
          mimeType: "text/xml",
        },
        { force: true },
      );
    });
    cy.get("button").contains("Bestätigen").click();
    cy.get(".blocklyText").contains("Erstelle Text aus").should("exist");
  };

  // the block group of the block with this label
  const block = (label) =>
    cy.get(".blocklyText").contains(label).closest(".blocklyDraggable");

  it("[DocMode] disables single blocks without doc mode", () => {
    loadProject("");
    block("Erstelle Text aus").should("have.class", "blocklyDisabled");
    block("Erstelle Text aus").rightclick({ force: true });
    cy.get(".blocklyContextMenu").should("be.visible");
    cy.get(".blocklyContextMenu")
      .contains("XML für die Doku kopieren")
      .should("not.exist");
  });

  const rightclickStartBlock = () =>
    cy.get('g[data-id="start"]').rightclick({ force: true });

  it("[DocMode] keeps the start block without doc mode", () => {
    loadProject("");
    rightclickStartBlock();
    cy.contains(".blocklyContextMenu", /löschen/i).should("not.exist");
  });

  it("[DocMode] deletes the start block and does not restore it", () => {
    loadProject("?docMode=true");
    rightclickStartBlock();
    cy.get(".blocklyContextMenu")
      .contains(/löschen/i)
      .click();
    cy.get(".blocklyText").contains("Setup()").should("not.exist");
    cy.get(".blocklyText").contains("Erstelle Text aus").should("exist");

    // still gone after a reload (autosave), as long as doc mode is on
    cy.wait(1000);
    cy.reload();
    cy.get(".blocklyText", { timeout: 10000 })
      .contains("Erstelle Text aus")
      .should("exist");
    cy.get(".blocklyText").contains("Setup()").should("not.exist");
  });

  it("[DocMode] keeps single blocks enabled and copies one as XML", () => {
    loadProject("?docMode=true");
    block("Erstelle Text aus").should("not.have.class", "blocklyDisabled");
    cy.window().then((win) =>
      cy.stub(win.navigator.clipboard, "writeText").resolves().as("copy"),
    );

    // a statement block: only this block, not the one below it
    cy.get(".blocklyText")
      .contains("500")
      .closest(".blocklyDraggable")
      .parents(".blocklyDraggable")
      .first()
      .rightclick({ force: true });
    cy.get(".blocklyContextMenu").contains("XML für die Doku kopieren").click();
    cy.get("@copy")
      .should("have.been.calledOnce")
      .its("firstCall.args.0")
      .then((xml) => {
        expect(xml).to.include('board="MCU-S2"');
        expect(xml).to.include('<block type="time_delay">');
        expect(xml).to.include(">500<");
        expect(xml).not.to.include(">700<");
        expect(xml).not.to.include("<next>");
        expect(xml).not.to.include("disabled");
        expect(xml).not.to.include("arduino_functions");
      });
    cy.contains("Kopiert!").should("exist");
  });
});
