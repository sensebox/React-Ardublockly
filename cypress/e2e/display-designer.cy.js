/// <reference types="cypress" />

// Display designer: a graphical editor for the OLED display whose
// placeholders become value inputs on the block.
describe("Display designer block", () => {
  const design = {
    shapes: [
      { id: 1, type: "line", color: "WHITE", x1: 0, y1: 10, x2: 127, y2: 10 },
      {
        id: 2,
        type: "text",
        color: "WHITE",
        x: 0,
        y: 0,
        size: 1,
        text: "Grün °C",
      },
      {
        id: 3,
        type: "value",
        color: "WHITE",
        x: 0,
        y: 20,
        size: 2,
        name: "Temperatur",
      },
      {
        id: 4,
        type: "circle",
        color: "WHITE",
        x: 100,
        y: 40,
        r: 8,
        fill: true,
      },
      {
        id: 5,
        type: "bar",
        style: "battery",
        color: "WHITE",
        x: 104,
        y: 0,
        w: 22,
        h: 8,
        min: 0,
        max: 100,
        name: "Akku",
      },
    ],
    nextId: 6,
  };

  const workspaceXml =
    '<xml xmlns="https://developers.google.com/blockly/xml">' +
    '<block type="arduino_functions" id="start" deletable="false" x="27" y="16">' +
    '<statement name="LOOP_FUNC"><block type="sensebox_display_show" id="show">' +
    '<statement name="SHOW"><block type="sensebox_display_designer" id="designer">' +
    `<mutation design='${JSON.stringify(design)}'></mutation>` +
    '<field name="CLEAR">TRUE</field>' +
    '<value name="VALUE3"><block type="math_number" id="temp">' +
    '<field name="NUM">42</field></block></value>' +
    "</block></statement></block></statement></block></xml>";

  const pointer = {
    eventConstructor: "PointerEvent",
    pointerId: 1,
    isPrimary: true,
    pointerType: "mouse",
    button: 0,
    bubbles: true,
    force: true,
  };

  // Blockly and the editor canvas need real PointerEvents with coordinates
  const pointerAt = (subject, x, y, type, buttons) =>
    cy
      .wrap(subject)
      .trigger(type, { ...pointer, buttons, clientX: x, clientY: y });

  const clickElement = ($element) => {
    const rect = $element[0].getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    pointerAt($element, x, y, "pointerdown", 1);
    pointerAt($element, x, y, "pointerup", 0);
  };

  // Drags on the 128 x 64 canvas, in display pixels
  const dragOnCanvas = (from, to) => {
    cy.get('[data-testid="display-designer-canvas"]').then(($svg) => {
      const rect = $svg[0].getBoundingClientRect();
      const at = (point) => [
        rect.left + ((point.x + 0.5) / 128) * rect.width,
        rect.top + ((point.y + 0.5) / 64) * rect.height,
      ];
      pointerAt($svg, ...at(from), "pointerdown", 1);
      pointerAt($svg, ...at(to), "pointermove", 1);
      pointerAt($svg, ...at(to), "pointerup", 0);
    });
  };

  const generatedCode = (check) =>
    cy.window({ timeout: 10000 }).should((win) => {
      expect(win.monaco, "monaco loaded").to.exist;
      check(
        win.monaco.editor
          .getModels()
          .map((model) => model.getValue())
          .join("\n"),
      );
    });

  const openWorkspace = () => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("autoSaveXML", workspaceXml);
      },
    });
    cy.get('img[alt="Sensebox ESP"]', { timeout: 8000 }).click();
    cy.get('img[alt="Sensebox ESP"]').should("not.exist");
    generatedCode((code) => expect(code).to.include("display.print(42);"));
    // let the reload after board selection finish – it clears the undo stack
    cy.wait(500);
  };

  [
    { name: "MCU-S2", alt: "Sensebox ESP" },
    { name: "MCU-Eye", alt: "Sensebox ESP32S3" },
  ].forEach((board) => {
    it(`[Toolbox] offers the display designer on the ${board.name}`, () => {
      cy.visit("/");
      cy.get(`img[alt="${board.alt}"]`, { timeout: 8000 }).click();
      cy.get('.blocklyToolbox input[type="search"]', {
        timeout: 10000,
      }).click();
      cy.get('.blocklyToolbox input[type="search"]').type("Display-Design");
      cy.get(".blocklyToolboxFlyout .blocklyDraggable", { timeout: 5000 })
        .should("have.length.greaterThan", 0)
        .and("be.visible");
    });
  });

  it("[Generator] turns the design into display code", () => {
    openWorkspace();
    generatedCode((code) => {
      expect(code).to.include("display.cp437(true);");
      expect(code).to.include("display.clearDisplay();");
      expect(code).to.include("display.drawLine(0, 10, 127, 10, WHITE);");
      expect(code).to.include('display.print("Gr\\x81" "n \\xf8" "C");');
      expect(code).to.include("display.setCursor(0, 20);");
      expect(code).to.include("display.fillCircle(100, 40, 8, WHITE);");
      expect(code).to.include("display.drawRect(104, 0, 20, 8, WHITE);");
      expect(code).to.include("display.fillRect(124, 2, 2, 4, WHITE);");
      expect(code).to.include(
        "display.fillRect(106, 2, (int)(16 * ratio), 4, WHITE);",
      );
    });
    // every placeholder is an input on the block
    cy.get('.blocklyWorkspace g[data-id="designer"] .blocklyText')
      .should("contain.text", "Temperatur")
      .and("contain.text", "Akku");
  });

  it("[Editor] adds shapes and placeholders, keeps attached blocks and undoes", () => {
    openWorkspace();

    cy.get('.blocklyWorkspace g[data-id="designer"] .blocklyText')
      .contains(/Design\s+bearbeiten/)
      .then(clickElement);
    cy.get('[data-testid="display-designer-canvas"]', {
      timeout: 5000,
    }).should("be.visible");

    // draw a rectangle from (10, 30) to (29, 41)
    cy.get('[data-tool="rect"]').click();
    dragOnCanvas({ x: 10, y: 30 }, { x: 29, y: 41 });
    // place a new value placeholder with a single click
    cy.get('[data-tool="value"]').click();
    dragOnCanvas({ x: 60, y: 50 }, { x: 60, y: 50 });
    cy.contains("li, div", "Wert 2").should("exist");
    cy.contains("button", "Übernehmen").click();
    cy.get('[data-testid="display-designer-canvas"]').should("not.exist");

    generatedCode((code) => {
      expect(code).to.include("display.drawRect(10, 30, 20, 12, WHITE);");
      expect(code).to.include("display.setCursor(60, 50);");
      // the block attached to the existing placeholder is still connected
      expect(code).to.include("display.print(42);");
      expect(code).to.include('display.print("--");');
    });
    // Blockly renders spaces in labels as non-breaking spaces
    cy.get('.blocklyWorkspace g[data-id="designer"] .blocklyText')
      .contains(/Wert\s2/)
      .should("exist");

    // one undo reverts the whole editing session
    cy.get(".undoWorkspace").click();
    generatedCode((code) => {
      expect(code).not.to.include("display.drawRect(10, 30, 20, 12, WHITE);");
      expect(code).not.to.include('display.print("--");');
      expect(code).to.include("display.print(42);");
    });
  });
});
