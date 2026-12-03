/// <reference types="cypress" />

// Label from src/components/Blockly/helpers/boardOptions.js
const EYE_LABEL = "senseBox MCU Eye";
const RIBBON = '[data-testid="gallery-item-boards"]';

const CARD_LINK = 'a[href^="/gallery/"]';

// Rewrites the boards of the real gallery response. The real creators are kept,
// so the allowed-authors filter of the gallery still applies.
const visitGallery = ({ board, boardsFor }) => {
  // Only the API call (JSON), not the page request for /gallery (HTML)
  cy.intercept(
    {
      method: "GET",
      url: "**/gallery",
      headers: { accept: /application\/json/ },
    },
    (req) => {
      req.continue((res) => {
        if (!Array.isArray(res.body?.galleries)) return;
        res.body.galleries = res.body.galleries.map((g, i) => ({
          ...g,
          boards: boardsFor(i),
        }));
      });
    },
  ).as("getGallery");

  cy.visit("/gallery", {
    onBeforeLoad(win) {
      win.sessionStorage.setItem("board", board);
    },
  });
  cy.wait("@getGallery");
};

const selectBoardFilter = (value) => {
  cy.get("#gallery-board-filter").click();
  cy.get(`li[data-value="${value}"]`).click();
};

describe("Gallery board filter", () => {
  it("[Gallery] hides projects tagged for another board", () => {
    visitGallery({ board: "MCU-EYE", boardsFor: () => ["MCU-S2"] });

    cy.get("#gallery-board-filter").should("contain", EYE_LABEL);
    cy.contains("Keine Projekte gefunden").should("be.visible");
    cy.get(CARD_LINK).should("not.exist");

    selectBoardFilter("MCU-S2");
    cy.get(CARD_LINK, { timeout: 10000 }).should("exist");
  });

  it("[Gallery] shows only projects matching the selected board", () => {
    visitGallery({
      board: "MCU-S2",
      boardsFor: (i) => (i % 2 ? ["MCU-EYE"] : ["MCU-S2"]),
    });

    cy.get(CARD_LINK, { timeout: 10000 }).should("exist");
    cy.get(RIBBON).should("not.contain", "MCU-Eye");
    cy.get(RIBBON).first().should("have.text", "MCU-S2");
  });

  it("[Gallery] shows 'all boards' on the ribbon for projects with all boards", () => {
    visitGallery({
      board: "MCU-S2",
      boardsFor: () => ["MCU", "MCU-EYE", "MCU-S2"],
    });

    cy.get(RIBBON, { timeout: 10000 })
      .first()
      .should("have.text", "Alle Boards");
  });

  it("[Gallery] shows no ribbon for projects without board tags", () => {
    visitGallery({ board: "MCU-S2", boardsFor: () => undefined });

    cy.get(CARD_LINK, { timeout: 10000 }).should("exist");
    cy.get(RIBBON).should("not.exist");
  });

  it("[Gallery] shows projects without board tags for every board", () => {
    visitGallery({ board: "MCU-EYE", boardsFor: () => undefined });

    cy.get(CARD_LINK, { timeout: 10000 }).should("exist");
  });

  it("[Gallery] shows both boards on the ribbon for two-board projects", () => {
    visitGallery({ board: "MCU-EYE", boardsFor: () => ["MCU-EYE", "MCU-S2"] });

    cy.get(RIBBON, { timeout: 10000 })
      .first()
      .should("have.text", "MCU-S2 · MCU-Eye");
  });

  it("[Gallery] shows all projects when 'all boards' is selected", () => {
    visitGallery({ board: "MCU-EYE", boardsFor: () => ["MCU-S2"] });

    cy.get(CARD_LINK).should("not.exist");
    selectBoardFilter("");
    cy.get("#gallery-board-filter").should("contain", "Alle Boards");
    cy.get(CARD_LINK, { timeout: 10000 }).should("exist");
  });
});
