/// <reference types="cypress" />

describe("Toolbox sensor category", () => {
  const openSensors = (alt) => {
    cy.visit("/");
    cy.get(`img[alt="${alt}"]`, { timeout: 8000 }).click();
    cy.contains(".blocklyToolboxCategory", /^(Sensoren|Sensors)$/, {
      timeout: 10000,
    }).click();
  };

  const expectKitGroup = (kitName) => {
    cy.get(".blocklyToolboxFlyout .blocklyFlyoutLabel.toolboxLabelKit", {
      timeout: 5000,
    })
      .should("be.visible")
      .invoke("text")
      .should("match", kitName);

    cy.get(".blocklyToolboxFlyout .blocklyFlyoutLabel.toolboxLabelOtherSensors")
      .should("exist")
      .invoke("text")
      .should("match", /Weitere Sensoren|Other sensors/);

    // The kit group is highlighted with a box behind its blocks
    cy.get(".blocklyToolboxFlyout rect.toolboxGroupBox.toolboxLabelKitBox")
      .should("have.length", 1)
      .invoke("attr", "height")
      .then((height) => expect(Number(height)).to.be.greaterThan(100));
  };

  it("[Toolbox] groups the senseBox:edu S2 sensors on MCU-S2", () => {
    openSensors("Sensebox ESP");
    expectKitGroup(/senseBox:edu S2/);
  });

  it("[Toolbox] groups the senseBox:edu sensors on MCU", () => {
    openSensors("Sensebox MCU");
    expectKitGroup(/senseBox:edu(?! S2)/);
  });

  it("[Toolbox] shows no senseBox:edu group on MCU-Eye", () => {
    openSensors("Sensebox ESP32S3");

    cy.get(".blocklyToolboxFlyout .blocklyDraggable", { timeout: 5000 }).should(
      "have.length.greaterThan",
      0,
    );
    cy.get(".blocklyToolboxFlyout .toolboxLabelKit").should("not.exist");
    cy.get(".blocklyToolboxFlyout rect.toolboxGroupBox").should("not.exist");
  });
});
