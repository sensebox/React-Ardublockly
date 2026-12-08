/// <reference types="cypress" />

describe("UI refresh", () => {
  it("[DeviceSelection] shows one card per board and selects a board", () => {
    cy.visit("/");

    cy.get('[data-testid="device-selection"]', { timeout: 8000 })
      .find('[data-testid^="board-card-"]')
      .should("have.length", 3);

    cy.get('[data-testid="board-card-MCU-S2"]').click();
    cy.get('[data-testid="device-selection"]').should("not.exist");

    cy.window()
      .its("sessionStorage")
      .invoke("getItem", "board")
      .should("eq", "MCU-S2");
  });

  it("[Settings] shows the three setting groups", () => {
    cy.visit("/settings");

    cy.get("h1").should("contain.text", "Einstellungen");
    cy.get('[data-testid="settings-group-general"]').should("be.visible");
    cy.get('[data-testid="settings-group-editor"]').should("be.visible");
    cy.get('[data-testid="settings-group-board"]').should("be.visible");
  });

  it("[Settings] changes the board via a board card", () => {
    cy.visit("/settings");

    cy.get('#device-selector [data-testid="board-card-MCU"]').click();
    cy.window()
      .its("sessionStorage")
      .invoke("getItem", "board")
      .should("eq", "MCU");
  });

  it("[Settings] falls back to Thrasos when Geras was stored", () => {
    cy.visit("/settings", {
      onBeforeLoad(win) {
        win.localStorage.setItem("renderer", "geras");
      },
    });
    cy.get('[data-testid="renderer-thrasos"]').should(
      "have.attr",
      "aria-checked",
      "true",
    );
  });

  it("[Settings] selects a renderer via preview card and toggles switches", () => {
    cy.visit("/settings");

    // Thrasos is the default, Geras is no longer offered
    cy.get('[data-testid="renderer-thrasos"]').should(
      "have.attr",
      "aria-checked",
      "true",
    );
    cy.get('[data-testid="renderer-geras"]').should("not.exist");

    cy.get('[data-testid="renderer-zelos"]').click();
    cy.get('[data-testid="renderer-zelos"]').should(
      "have.attr",
      "aria-checked",
      "true",
    );
    cy.get('[data-testid="renderer-thrasos"]').click();
    cy.get('[data-testid="renderer-thrasos"]').should(
      "have.attr",
      "aria-checked",
      "true",
    );
    cy.window()
      .its("localStorage")
      .invoke("getItem", "renderer")
      .should("eq", "thrasos");

    // MUI switch inputs are visually hidden (opacity 0)
    cy.get("#sounds-selector").check({ force: true }).should("be.checked");
    cy.get("#sounds-selector")
      .uncheck({ force: true })
      .should("not.be.checked");
  });

  it("[Dialog] closes the reset dialog via the close button", () => {
    cy.visit("/");
    cy.get('[data-testid="board-card-MCU-S2"]', { timeout: 8000 }).click();

    cy.get("svg.fa-broom").parents("button").first().click();
    cy.get('[role="dialog"]').should("be.visible");
    cy.get('[role="dialog"] button[aria-label="Schließen"]').click();
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("[Dialog] shows an error dialog for files that are not XML", () => {
    cy.visit("/");
    cy.get('[data-testid="board-card-MCU-S2"]', { timeout: 8000 }).click();

    cy.get("#open-blocks").selectFile(
      {
        contents: Cypress.Buffer.from("not xml"),
        fileName: "notes.txt",
        mimeType: "text/plain",
      },
      { force: true },
    );
    cy.get('[role="dialog"]').should("be.visible");
    cy.get('[role="dialog"]').contains("button", "Schließen").click();
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("[CodeEditor] shows the toolbar above the editor and toggles the bottom panel", () => {
    cy.visit("/codeeditor");
    cy.get('[data-testid="board-card-MCU-S2"]', { timeout: 8000 }).click();

    cy.get("#compile").should("be.visible");
    cy.get('[data-testid="codeeditor-board"]').should(
      "contain.text",
      "senseBox MCU S2",
    );
    cy.get(".monaco-editor", { timeout: 10000 }).should("be.visible");

    cy.get('[data-testid="codeeditor-libraries-toggle"]').click();
    cy.get('[role="tab"][aria-selected="true"]').should(
      "contain.text",
      "Bibliotheken",
    );
    cy.get('[data-testid="codeeditor-serial-toggle"]').click();
    cy.get('[role="tab"][aria-selected="true"]').should(
      "contain.text",
      "Serieller Monitor",
    );
    cy.get('[data-testid="codeeditor-serial-toggle"]').click();
    cy.get('[data-testid="codeeditor-serial-toggle"]').should(
      "have.attr",
      "aria-pressed",
      "false",
    );
  });

  it("[CodeViewer] shows Arduino by default and switches to XML", () => {
    cy.visit("/");
    cy.get('[data-testid="board-card-MCU-S2"]', { timeout: 8000 }).click();

    cy.get("#codeviewer-headline").should("contain.text", "Arduino");
    cy.get('[data-testid="codeviewer-arduino"]').should(
      "have.attr",
      "aria-pressed",
      "true",
    );
    cy.get(".monaco-editor .view-lines", { timeout: 10000 }).should(
      "contain.text",
      "setup",
    );

    cy.get('[data-testid="codeviewer-xml"]').click();
    cy.get("#codeviewer-headline").should("contain.text", "XML");
    cy.get(".monaco-editor .view-lines").should("contain.text", "xml");

    cy.get('[data-testid="codeviewer-arduino"]').click();
    cy.get("#codeviewer-headline").should("contain.text", "Arduino");
  });

  it("[NotFound] links back to the start page", () => {
    cy.visit("/this-page-does-not-exist");

    cy.get('[data-testid="notfound-home"]').should("be.visible").click();
    cy.location("pathname").should("eq", "/");
  });

  it("[Login] renders the login card", () => {
    cy.visit("/user/login");

    cy.get("h1").should("contain.text", "Anmelden");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");
    cy.get('button[type="submit"]').should("be.visible");
  });
});
