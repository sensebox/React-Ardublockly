/// <reference types="cypress" />

// MAX17048 battery gauge block (sensors category, MCU-S2 and MCU-Eye)
describe("MAX17048 battery gauge block", () => {
  const boards = [
    { alt: "Sensebox ESP", board: "MCU-S2" },
    { alt: "Sensebox ESP32S3", board: "MCU-EYE" },
  ];

  boards.forEach(({ alt, board }) => {
    it(`[Blockly] offers the block in the sensors category (${board})`, () => {
      cy.visit("/");
      cy.get(`img[alt="${alt}"]`, { timeout: 8000 }).click();
      cy.get(".blocklyMainBackground", { timeout: 8000 }).should("exist");
      cy.contains(".blocklyToolboxCategory", /^Sensoren$/).click();
      cy.get(".blocklyFlyout .blocklyText")
        .contains(/^Akku-Ladestand$/)
        .should("exist");
    });

    it(`[Blockly] compiles the block (${board})`, () => {
      cy.intercept({ method: "POST", pathname: "/compile" }).as("compile");

      cy.visit("/");
      cy.get(`img[alt="${alt}"]`, { timeout: 8000 }).click();
      cy.fixture("max17048.xml").then((xml) => {
        cy.get("#open-blocks").selectFile(
          {
            contents: Cypress.Buffer.from(
              xml.replace('board="MCU-S2"', `board="${board}"`),
            ),
            fileName: "max17048.xml",
            mimeType: "text/xml",
          },
          { force: true },
        );
      });
      cy.get("button").contains("Bestätigen").click();
      cy.get(".blocklyText")
        .contains(/Ladestand\s+in\s+%/)
        .should("exist");

      cy.get('button[aria-label="Compile code"]').click();
      // The MCU-Eye (ESP32-S3) build takes ~20s on an idle compiler, so leave
      // headroom for a busy compiler service.
      cy.wait("@compile", {
        requestTimeout: 30000,
        responseTimeout: 90000,
      }).then((interception) => {
        const { sketch } = interception.request.body;
        expect(sketch).to.include('#include "Adafruit_MAX1704X.h"');
        expect(sketch).to.include("Adafruit_MAX17048 maxlipo;");
        expect(sketch).to.include("maxlipo.begin();");
        expect(sketch).to.include("maxlipo.cellPercent()");
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.data.id).to.be.a("string");
      });
    });
  });
});
