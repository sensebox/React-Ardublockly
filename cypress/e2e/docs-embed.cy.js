/// <reference types="cypress" />

// /embedded/docs is embedded into documentation pages (iframe) and receives
// the example program from the embedding page via postMessage.
describe("Documentation embed", () => {
  const autosave =
    '<xml xmlns="https://developers.google.com/blockly/xml"></xml>';

  // Turns the test window into a documentation page that embeds Blockly
  const mountHost = (query) => {
    cy.visit("/settings", {
      onBeforeLoad: (win) => win.localStorage.setItem("autoSaveXML", autosave),
    });
    cy.window().then((win) => {
      win.document.open();
      win.document.write(
        `<iframe id="docs" src="/embedded/docs?${query}" style="width:1000px;height:700px"></iframe>`,
      );
      win.document.close();
      win.docsMessages = [];
      win.addEventListener("message", (e) => win.docsMessages.push(e.data));
    });
  };

  const messageTypes = () =>
    cy
      .window()
      .its("docsMessages")
      .invoke("map", (m) => m.type);

  // Sends from the host page, so the iframe sees its parent as the sender
  const sendXml = (xml) =>
    cy
      .window()
      .then((win) =>
        win.eval(
          `document.getElementById("docs").contentWindow.postMessage({ type: "load-xml", xml: ${JSON.stringify(xml)} }, "*")`,
        ),
      );

  const frame = () =>
    cy
      .get("#docs")
      .its("0.contentDocument.body")
      .should("not.be.empty")
      .then(cy.wrap);

  it("[Docs] shows the example in English with the board of the XML", () => {
    mountHost("lang=en");
    messageTypes().should("include", "ready");
    cy.fixture("docs-example.xml").then(sendXml);
    messageTypes().should("include", "xml-loaded");

    frame()
      .find(".blocklyText", { timeout: 10000 })
      .contains("hello docs")
      .should("exist");
    frame()
      .find(".blocklyText")
      .contains(/^print/)
      .should("exist");
    cy.get("#docs")
      .its("0.contentWindow.sessionStorage")
      .invoke("getItem", "board")
      .should("eq", "MCU-EYE");
  });

  it("[Docs] uses German by default and keeps the user's autosave", () => {
    mountHost("board=MCU-S2");
    messageTypes().should("include", "ready");
    cy.fixture("docs-example.xml").then(sendXml);
    frame()
      .find(".blocklyText", { timeout: 10000 })
      .contains(/^schreibe/)
      .should("exist");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "autoSaveXML")
      .should("eq", autosave);
  });

  it("[Docs] shows only the blocks, inside the frame", () => {
    mountHost("lang=en");
    messageTypes().should("include", "ready");
    cy.fixture("docs-example.xml").then(sendXml);
    frame()
      .find(".blocklyText", { timeout: 10000 })
      .contains("hello docs")
      .should("exist");

    // no editor: no workspace, toolbox, board selection or buttons
    frame().find(".blocklySvg").should("not.exist");
    frame().find(".blocklyToolbox").should("not.exist");
    frame().find('[data-testid="device-selection"]').should("not.exist");
    frame().find('[data-testid="docs-open-in-blockly"]').should("not.exist");
    cy.get("#docs").then(($iframe) => {
      const frameRect = $iframe[0].getBoundingClientRect();
      const blocks = $iframe[0].contentDocument
        .querySelector(".blocklyBlockCanvas")
        .getBoundingClientRect();
      expect(blocks.width).to.be.greaterThan(0);
      expect(blocks.left).to.be.at.least(0);
      expect(blocks.top).to.be.at.least(0);
      expect(blocks.right).to.be.at.most(frameRect.width);
      expect(blocks.bottom).to.be.at.most(frameRect.height);
    });
  });

  it("[Docs] opens the example in Blockly in a new workspace tab", () => {
    const ownTab = {
      id: "own",
      name: "my project",
      board: "MCU-S2",
      xml: '<xml xmlns="https://developers.google.com/blockly/xml"></xml>',
    };
    mountHost("lang=en&openButton=true");
    messageTypes().should("include", "ready");
    cy.fixture("docs-example.xml").then(sendXml);
    frame()
      .find('[data-testid="docs-open-in-blockly"]')
      .should("contain", "Open in Blockly")
      .and("have.attr", "target", "_blank")
      .and("have.attr", "href")
      .and("match", /^http:\/\/localhost:3000\/open#xml=[\w-]+$/)
      .then((href) => {
        cy.visit(href, {
          onBeforeLoad: (win) => {
            win.localStorage.setItem(
              "workspaceTabs",
              JSON.stringify({ activeId: "own", tabs: [ownTab] }),
            );
          },
        });
      });

    cy.location("pathname").should("eq", "/");
    cy.location("hash").should("eq", "");
    cy.get(".blocklyText", { timeout: 10000 })
      .contains("hello docs")
      .should("exist");
    cy.window().then((win) => {
      const { tabs, activeId } = JSON.parse(
        win.localStorage.getItem("workspaceTabs"),
      );
      expect(tabs).to.have.length(2);
      expect(tabs[0]).to.deep.equal(ownTab);
      expect(activeId).to.eq(tabs[1].id);
      expect(tabs[1].board).to.eq("MCU-EYE");
      expect(win.sessionStorage.getItem("board")).to.eq("MCU-EYE");
    });
  });

  it("[Docs] shows an error for a broken open link", () => {
    cy.visit("/open#xml=broken");
    cy.contains("kein gültiges Blockly-Programm").should("exist");
    cy.contains("button", "Zum Editor").click();
    cy.location("pathname").should("eq", "/");
  });

  it("[Docs] does not open more than 10 workspace tabs", () => {
    const tabs = Array.from({ length: 10 }, (_, i) => ({
      id: `t${i}`,
      name: `tab ${i}`,
      board: "MCU-S2",
      xml: null,
    }));
    mountHost("lang=de&openButton=true");
    messageTypes().should("include", "ready");
    cy.fixture("docs-example.xml").then(sendXml);
    frame()
      .find('[data-testid="docs-open-in-blockly"]')
      .should("have.attr", "href")
      .then((href) => {
        cy.visit(href, {
          onBeforeLoad: (win) => {
            win.localStorage.setItem(
              "workspaceTabs",
              JSON.stringify({ activeId: "t0", tabs }),
            );
          },
        });
      });
    cy.contains("höchstens 10 Workspaces").should("exist");
    cy.window().then((win) => {
      expect(
        JSON.parse(win.localStorage.getItem("workspaceTabs")).tabs,
      ).to.have.length(10);
    });
  });

  it("[Docs] reports invalid XML", () => {
    mountHost("lang=en");
    messageTypes().should("include", "ready");
    sendXml("<xml");
    messageTypes().should("include", "error");
  });
});
