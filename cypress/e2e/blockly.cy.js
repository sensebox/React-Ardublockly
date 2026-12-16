/// <reference types="cypress" />

describe("Blockly Editor Page Tests", () => {
  const boards = [
    { name: "senseBox ESP", alt: "Sensebox ESP", expected: "MCU-S2" },
    { name: "senseBox MCU", alt: "Sensebox MCU", expected: "MCU" },
  ];

  it("[Blockly] visits the editor page", () => {
    cy.visit("/");
  });

  it("[Blockly] visits the tutorial page", () => {
    cy.visit("/tutorial");

    cy.get("h1, h2, h3")
      .contains(/tutorial/i)
      .should("be.visible");
  });

  it("[Blockly] visits the gallery page", () => {
    cy.visit("/gallery");

    cy.get("h1, h2, h3, h4")
      .contains(/Galerie/i)
      .should("be.visible");
  });

  it("[Gallery] clicks on a gallery item card and navigates to project detail", () => {
    cy.visit("/gallery");

    // Wait for gallery links to load and be visible
    cy.get('a[href^="/gallery/"]', { timeout: 10000 })
      .should("exist")
      .and("be.visible")
      .first()
      .invoke("attr", "href")
      .then((href) => {
        // Click on the first gallery link
        cy.get('a[href^="/gallery/"]').first().click();

        // Wait for navigation and verify we're on the project detail page
        cy.url({ timeout: 10000 }).should("include", href);

        // Verify that we're on a project detail page
        cy.get("body").should("exist");
      });
  });

  it("[Gallery] shows board selection and device connect on project detail", () => {
    cy.visit("/gallery");

    cy.get('a[href^="/gallery/"]', { timeout: 10000 }).first().click();
    cy.url({ timeout: 10000 }).should("match", /\/gallery\/.+/);

    // fresh session: the board selection dialog opens first
    cy.get('img[alt="Sensebox MCU"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");

    cy.get("#navbar-selected-board").should("be.visible").click();
    cy.get("#navbarBoardSelect").contains("li", "MCU-S2").click();
    cy.get("#navbar-selected-board").should("contain", "MCU-S2");

    // the connect button is only rendered when WebSerial is available
    cy.window().then((win) => {
      if ("serial" in win.navigator) {
        cy.get("#navbar-device-connect").should("be.visible");
      }
    });
  });

  it("[Gallery] shows breadcrumbs and toolbar in one bar", () => {
    // wide enough for breadcrumbs and the full toolbar in one row
    cy.viewport(1400, 900);
    cy.visit("/gallery");

    cy.get('a[href^="/gallery/"]', { timeout: 10000 }).first().click();
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");

    cy.get('nav[aria-label="breadcrumb"]').should("be.visible");
    cy.get(".workspaceFunc").should("be.visible");
    // both sit in the same row of the bar
    cy.get('nav[aria-label="breadcrumb"]').then(($nav) => {
      cy.get(".workspaceFunc").then(($toolbar) => {
        const nav = $nav[0].getBoundingClientRect();
        const toolbar = $toolbar[0].getBoundingClientRect();
        expect(nav.top).to.be.lessThan(toolbar.bottom);
        expect(toolbar.top).to.be.lessThan(nav.bottom);
      });
    });
  });

  it("[Blockly] visits the faq page", () => {
    cy.visit("/faq");

    // ✅ Check that a headline exists with the text "FAQ" (non case-sensitive)
    cy.get("h1, h2, h3")
      .invoke("text")
      .then((text) => {
        expect(text.toLowerCase()).to.include("faq");
      });
  });

  it("[Blockly] visits the settings page", () => {
    cy.visit("/settings");
  });

  it("[Blockly] visits the login page", () => {
    cy.visit("/user/login");
  });

  it("[Blockly] navigates to tutorial and back", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]').click();

    // open the sidebar (button with fa-bars icon)
    const menuButton = cy.get("button").find("svg.fa-bars").parents("button");
    menuButton.click();

    // navigate to tutorial
    cy.get('a[href="/tutorial"]').click();
    cy.wait(1000);
    cy.url().should("include", "/tutorial");
    cy.wait(1000);

    // navigate back to blockly
    menuButton.click();
    cy.get('a[href="/"]').find("span").contains("Blockly").parents("a").click();
    cy.wait(1000);
    cy.url().should("include", "/");

    // check if compile button exists
    cy.get('button[aria-label="Compile code"]').should("exist");
  });

  it("[Blockly] shows legal links in the sidebar instead of a footer", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]').click();

    cy.get("footer").should("not.exist");

    cy.get("button").find("svg.fa-bars").parents("button").click();
    cy.get(".MuiDrawer-paper").within(() => {
      cy.get('a[href="/impressum"]').should("be.visible");
      cy.get('a[href="/privacy"]').should("be.visible");
      cy.get('a[href="https://sensebox.de"]')
        .should("be.visible")
        .and("have.attr", "target", "_blank");
      cy.get('a[href="/news"]').should("not.exist");
    });
  });
  // ✅ Extended board selection test (case-insensitive)
  boards.forEach((board) => {
    it(`[Blockly] selects ${board.name}`, () => {
      cy.visit("/");

      // Click the board image
      cy.get(`img[alt="${board.alt}"]`, { timeout: 8000 }).click();

      cy.wait(500); // give Redux and UI some time

      // ✅ Check sessionStorage (non case-sensitive)
      cy.window()
        .its("sessionStorage")
        .invoke("getItem", "board")
        .then((value) => {
          expect(value?.toLowerCase()).to.eq(board.expected.toLowerCase());
        });

      // ✅ Check the navbar text (non case-sensitive)
      cy.get("#navbar-selected-board")
        .should("be.visible")
        .invoke("text")
        .then((text) => {
          expect(text.trim().toLowerCase()).to.include(
            board.expected.toLowerCase(),
          );
        });
    });
  });

  it("[Blockly] changes the language in settings and verifies via headline", () => {
    cy.visit("/settings");

    cy.get("#language-selector").click();
    cy.get('li[data-value="en_US"]').click();

    cy.get("#settingsLanguage")
      .should("be.visible")
      .and("contain.text", "Language");

    // switch back to German
    cy.get("#language-selector").click();
    cy.get('li[data-value="de_DE"]').click();

    cy.get("#settingsLanguage")
      .should("be.visible")
      .and("contain.text", "Sprache");
  });

  it("[Blockly] changes to tablet mode and compiles code for esp32", () => {
    cy.intercept({
      method: "POST",
      pathname: "/compile",
    }).as("compile");

    cy.visit("/settings");
    // the MUI switch input is visually hidden (opacity 0)
    cy.get("#ota-selector").check({ force: true });
    cy.visit("/");
    cy.contains("button", "Schließen").click();
    cy.get('img[alt="Sensebox ESP"]').click();
    cy.get('button[aria-label="Compile code"]').click();

    cy.wait("@compile", {
      responseTimeout: 30000,
      requestTimeout: 30000,
    }).then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body).to.have.property("data");
      expect(interception.response.body.data).to.have.property("id");
      expect(interception.response.body.data.id).to.be.a("string");

      // Verify modal appears with blocklyconnect-app link
      cy.get('a[href*="blocklyconnect-app://sketch/"]', { timeout: 10000 })
        .should("be.visible")
        .and("have.attr", "href")
        .then((href) => {
          expect(href).to.match(
            /^blocklyconnect-app:\/\/sketch\/.+\/.+\/MCU-S2$/,
          );
        });
    });
  });

  it("[Blockly] changes to tablet mode and compiles code for MCU", () => {
    cy.intercept({
      method: "POST",
      pathname: "/compile",
    }).as("compile");

    cy.visit("/settings");
    // the MUI switch input is visually hidden (opacity 0)
    cy.get("#ota-selector").check({ force: true });
    cy.visit("/");
    cy.contains("button", "Schließen").click();
    cy.get('img[alt="Sensebox MCU"]').click();
    cy.get('button[aria-label="Compile code"]').click();

    cy.wait("@compile", {
      responseTimeout: 30000,
      requestTimeout: 30000,
    }).then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body).to.have.property("data");
      expect(interception.response.body.data).to.have.property("id");
      expect(interception.response.body.data.id).to.be.a("string");
    });
  });

  it("[Blockly] compiles code", () => {
    cy.intercept({
      method: "POST",
      pathname: "/compile",
    }).as("compile");

    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]').click();
    cy.get('button[aria-label="Compile code"]').click();

    cy.wait("@compile", {
      responseTimeout: 30000,
      requestTimeout: 30000,
    }).then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body).to.have.property("data");
      expect(interception.response.body.data).to.have.property("id");
      expect(interception.response.body.data.id).to.be.a("string");
    });
  });

  it("[Blockly] cancels compilation via close button", () => {
    cy.intercept(
      { method: "POST", pathname: "/compile" },
      { delay: 10000, body: { data: { id: "cancelled" } } },
    ).as("compile");

    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]').click();
    cy.get('button[aria-label="Compile code"]').click();

    cy.get('[role="dialog"]').should("be.visible");
    cy.get("#compilation-dialog-close").click();
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("[Blockly] cancels compilation via escape key", () => {
    cy.intercept(
      { method: "POST", pathname: "/compile" },
      { delay: 10000, body: { data: { id: "cancelled" } } },
    ).as("compile");

    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]').click();
    cy.get('button[aria-label="Compile code"]').click();

    cy.get('[role="dialog"]').should("be.visible");
    cy.get("body").type("{esc}");
    cy.get('[role="dialog"]').should("not.exist");
  });
  it("[Blockly] undoes the last workspace change via toolbar button", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");
    // let the reload after board selection finish – it clears the undo stack
    cy.wait(500);

    const block = () =>
      cy.get(".blocklyBlockCanvas > .blocklyDraggable").first();

    block()
      .invoke("attr", "transform")
      .then((initialTransform) => {
        // drag the initial setup/loop block to create an undoable move event.
        // Blockly needs real PointerEvents with coordinates on pointerdown,
        // otherwise the drag distance can't be computed and nothing moves.
        block()
          .find(".blocklyPath")
          .first()
          .then(($path) => {
            const rect = $path[0].getBoundingClientRect();
            const x = rect.left + 20;
            const y = rect.top + 20;
            const pointer = {
              eventConstructor: "PointerEvent",
              pointerId: 1,
              isPrimary: true,
              pointerType: "mouse",
              button: 0,
              buttons: 1,
              bubbles: true,
              force: true,
            };

            cy.wrap($path).trigger("pointerdown", {
              ...pointer,
              clientX: x,
              clientY: y,
            });
            cy.document()
              .trigger("pointermove", {
                ...pointer,
                clientX: x + 30,
                clientY: y + 30,
              })
              .trigger("pointermove", {
                ...pointer,
                clientX: x + 150,
                clientY: y + 120,
              })
              .trigger("pointerup", {
                ...pointer,
                buttons: 0,
                clientX: x + 150,
                clientY: y + 120,
              });
          });

        block().should("not.have.attr", "transform", initialTransform);

        cy.get(".undoWorkspace").click();

        block().should("have.attr", "transform", initialTransform);
      });
  });

  it("[Blockly] undo after reset does not restore the previous workspace", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");
    // let the reload after board selection finish – it clears the undo stack
    cy.wait(500);

    const blocks = () => cy.get(".blocklyBlockCanvas > .blocklyDraggable");
    const block = () => blocks().first();

    // drag the setup/loop block by (dx, dy) with real PointerEvents
    const dragBlock = (dx, dy) =>
      block()
        .find(".blocklyPath")
        .first()
        .then(($path) => {
          const rect = $path[0].getBoundingClientRect();
          const x = rect.left + 20;
          const y = rect.top + 20;
          const pointer = {
            eventConstructor: "PointerEvent",
            pointerId: 1,
            isPrimary: true,
            pointerType: "mouse",
            button: 0,
            buttons: 1,
            bubbles: true,
            force: true,
          };

          cy.wrap($path).trigger("pointerdown", {
            ...pointer,
            clientX: x,
            clientY: y,
          });
          cy.document()
            .trigger("pointermove", {
              ...pointer,
              clientX: x + 30,
              clientY: y + 30,
            })
            .trigger("pointermove", {
              ...pointer,
              clientX: x + dx,
              clientY: y + dy,
            })
            .trigger("pointerup", {
              ...pointer,
              buttons: 0,
              clientX: x + dx,
              clientY: y + dy,
            });
        });

    block()
      .invoke("attr", "transform")
      .then((initialTransform) => {
        // two moves: undoing the second one would leave the block at the
        // first drag position, which differs from the reset position
        dragBlock(150, 120);
        block().should("not.have.attr", "transform", initialTransform);
        block()
          .invoke("attr", "transform")
          .then((firstMoveTransform) => {
            dragBlock(100, 80);
            block().should("not.have.attr", "transform", firstMoveTransform);
          });

        cy.get(".resetWorkspace").click();
        cy.get('[role="dialog"] .MuiButton-containedError').click();
        block().should("have.attr", "transform", initialTransform);

        cy.get(".undoWorkspace").click();

        // the moves from before the reset must not be replayed
        blocks().should("have.length", 1);
        block().should("have.attr", "transform", initialTransform);
      });
  });

  it("[Blockly] undo after opening a file restores the previous program", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");
    // let the reload after board selection finish – it clears the undo stack
    cy.wait(500);

    const xml = `<xml xmlns="https://developers.google.com/blockly/xml" board="MCU-S2">
  <block type="arduino_functions" id="start" x="27" y="16"></block>
  <block type="time_delay" id="delay" x="400" y="16"></block>
</xml>`;
    cy.get("#open-blocks").selectFile(
      {
        contents: Cypress.Buffer.from(xml),
        fileName: "project.xml",
        mimeType: "text/xml",
      },
      { force: true },
    );
    cy.get('[role="dialog"] .MuiButton-contained').click();

    const blocks = () => cy.get(".blocklyBlockCanvas > .blocklyDraggable");
    blocks().should("have.length", 2);
    cy.get(".blocklyBlockCanvas .time_delay").should("exist");

    cy.get(".undoWorkspace").click();

    // one undo reverts the whole load: back to the initial setup/loop block
    blocks().should("have.length", 1);
    cy.get(".blocklyBlockCanvas .arduino_functions").should("exist");
    cy.get(".blocklyBlockCanvas .time_delay").should("not.exist");
  });

  it("[Blockly] resizes the code column via drag handle", () => {
    cy.viewport(1400, 900);
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('[role="dialog"]').should("not.exist");

    const column = () => cy.get('[data-testid="code-resize-handle"]').parent();
    const pointer = {
      eventConstructor: "PointerEvent",
      pointerId: 1,
      isPrimary: true,
      pointerType: "mouse",
      button: 0,
      buttons: 1,
      force: true,
    };

    column()
      .invoke("outerWidth")
      .then((initialWidth) => {
        cy.get('[data-testid="code-resize-handle"]').then(($handle) => {
          const rect = $handle[0].getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          const y = rect.top + 100;
          cy.wrap($handle).trigger("pointerdown", {
            ...pointer,
            clientX: x,
            clientY: y,
          });
          // drag 200px to the left → code column gets wider
          // (fired on document; bubbles up to the window listeners)
          cy.document()
            .trigger("pointermove", {
              ...pointer,
              clientX: x - 200,
              clientY: y,
            })
            .trigger("pointerup", {
              ...pointer,
              buttons: 0,
              clientX: x - 200,
              clientY: y,
            });
        });

        column()
          .invoke("outerWidth")
          .should("be.greaterThan", initialWidth + 100);

        // the width survives a reload
        cy.window()
          .its("localStorage")
          .invoke("getItem", "codeViewerWidth")
          .should("not.be.null");
        cy.reload();
        column()
          .invoke("outerWidth")
          .should("be.greaterThan", initialWidth + 100);

        // double-click resets to the default
        cy.get('[data-testid="code-resize-handle"]').dblclick({ force: true });
        column().invoke("outerWidth").should("be.closeTo", initialWidth, 5);
      });
  });

  it("[Blockly] undo after page reload keeps the workspace", () => {
    cy.visit("/");
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get(".blocklyBlockCanvas > .blocklyDraggable").should("exist");

    cy.reload();
    cy.get(".blocklyBlockCanvas > .blocklyDraggable").should("exist");

    cy.get(".undoWorkspace").click();

    // setup/loop block must still be there – nothing to undo after a reload
    cy.get(".blocklyBlockCanvas > .blocklyDraggable").should("exist");
  });
});
