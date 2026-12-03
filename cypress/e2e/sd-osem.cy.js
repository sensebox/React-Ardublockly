/// <reference types="cypress" />

// The "save for openSenseMap" SD block (mobile mode) must write to sdFile and
// include the dtostrf() header that matches the board.
describe("SD save for openSenseMap block", () => {
  const compileProject = (img, board) => {
    cy.intercept({ method: "POST", pathname: "/compile" }).as("compile");
    cy.visit("/");
    cy.get(`img[alt="${img}"]`, { timeout: 8000 }).click();
    cy.fixture("sd-osem-mobile.xml").then((xml) => {
      cy.get("#open-blocks").selectFile(
        {
          contents: Cypress.Buffer.from(
            xml.replace('board="MCU-S2"', `board="${board}"`),
          ),
          fileName: "sd-osem.xml",
          mimeType: "text/xml",
        },
        { force: true },
      );
    });
    cy.get("button").contains("Bestätigen").click();
    cy.get(".blocklyMainBackground", { timeout: 8000 }).should("exist");
    cy.get('button[aria-label="Compile code"]').click();
    return cy.wait("@compile", {
      responseTimeout: 30000,
      requestTimeout: 30000,
    });
  };

  const expectSdFileWrites = (sketch) => {
    expect(sketch).to.contain("sdFile.println(buffer);");
    expect(sketch).not.to.contain("null.println");
  };

  it("[Blockly] generates ESP32 code for the MCU-S2", () => {
    compileProject("Sensebox ESP", "MCU-S2").then((interception) => {
      const { sketch } = interception.request.body;
      expectSdFileWrites(sketch);
      expect(sketch).to.contain("#include <stdlib.h>");
      expect(sketch).not.to.contain("avr/dtostrf.h");
      expect(interception.response.statusCode).to.eq(200);
    });
  });

  it("[Blockly] keeps the AVR dtostrf header on the MCU", () => {
    compileProject("Sensebox MCU", "MCU").then((interception) => {
      const { sketch } = interception.request.body;
      expectSdFileWrites(sketch);
      expect(sketch).to.contain("#include <avr/dtostrf.h>");
      expect(interception.response.statusCode).to.eq(200);
    });
  });
});
