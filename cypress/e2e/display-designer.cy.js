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

    // the + buttons add elements in the middle of the display
    cy.get('[data-add="rect"]').click();
    cy.get('[data-testid="display-designer-toolbar"]').should("be.visible");
    // move the selected rectangle with the arrow keys
    cy.get('[data-testid="display-designer-canvas"]').type(
      "{rightarrow}{rightarrow}{downarrow}",
    );
    // the element list shows the position
    cy.contains("li", "Rechteck")
      .find('[data-testid="element-position"]')
      .should("have.text", "x 51 · y 25");
    cy.get('[data-add="value"]').click();
    // placeholder names are shown in editable inputs, not as text
    cy.get('[data-testid="element-title-input"]').should(($inputs) =>
      expect([...$inputs].map((input) => input.value)).to.include("Wert 2"),
    );
    // texts are edited directly on the display (the keys go to a hidden
    // input); a new text can be typed into right away
    cy.get('[data-add="text"]').click();
    cy.get('[data-testid="display-designer-text-input"]').should("have.focus");
    cy.get('[data-testid="display-designer-text-input"]').type(
      "{selectall}Hallo",
      { force: true },
    );
    cy.get('[data-testid="display-designer-caret"]').should("exist");
    cy.get('[data-testid="display-designer-text-input"]').type("{enter}", {
      force: true,
    });
    cy.get('[data-testid="display-designer-text-input"]').should("not.exist");
    // ... and in the element list
    cy.get('[data-testid="element-title-input"]')
      .filter((index, input) => input.value === "Hallo")
      .clear()
      .type("Hallo Welt{enter}");
    // invert: white background, everything drawn in black
    cy.get('[data-testid="display-designer-invert"]').click();
    cy.contains("button", "Übernehmen").click();
    cy.get('[data-testid="display-designer-canvas"]').should("not.exist");

    generatedCode((code) => {
      expect(code).to.include("display.fillRect(0, 0, 128, 64, WHITE);");
      expect(code).not.to.include("display.clearDisplay();");
      expect(code).to.include("display.drawRect(51, 25, 30, 16, BLACK);");
      expect(code).to.include("display.setTextColor(BLACK);");
      expect(code).to.include("display.setCursor(41, 25);");
      expect(code).to.include("display.setCursor(52, 28);");
      expect(code).to.include('display.print("Hallo Welt");');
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
      expect(code).not.to.include("display.drawRect(51, 25, 30, 16, BLACK);");
      expect(code).to.include("display.clearDisplay();");
      expect(code).not.to.include('display.print("--");');
      expect(code).to.include("display.print(42);");
    });
  });
});
