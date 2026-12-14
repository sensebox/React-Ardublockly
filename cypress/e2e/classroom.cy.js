/// <reference types="cypress" />

// All classroom API calls are stubbed. Only API requests (JSON) are matched,
// not the page requests for /classroom/... (HTML).
const api = (method, url) => ({
  method,
  url,
  headers: { accept: /application\/json/ },
});

const SESSION = {
  token: "student-token",
  classroom: { _id: "c1", name: "Klasse 7b" },
  student: { _id: "s1", nickname: "Fuchs" },
};

const EMPTY_XML =
  '<xml xmlns="https://developers.google.com/blockly/xml"></xml>';

const minutesAgo = (minutes) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

// visits a page with a board selected and optional localStorage entries
const visitWith = (url, storage = {}) =>
  cy.visit(url, {
    onBeforeLoad(win) {
      win.sessionStorage.setItem("board", "MCU-S2");
      Object.entries(storage).forEach(([key, value]) =>
        win.localStorage.setItem(key, value),
      );
    },
  });

const asStudent = { classroomSession: JSON.stringify(SESSION) };

// drags the first top-level block 150px to the right (an undoable change)
const dragFirstBlock = () =>
  cy
    .get(".blocklyBlockCanvas > .blocklyDraggable")
    .first()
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
        .trigger("pointermove", { ...pointer, clientX: x + 30, clientY: y })
        .trigger("pointermove", { ...pointer, clientX: x + 150, clientY: y })
        .trigger("pointerup", {
          ...pointer,
          buttons: 0,
          clientX: x + 150,
          clientY: y,
        });
    });

// Blockly fires change events via requestAnimationFrame → setTimeout(0);
// with a faked clock they only run when the clock is ticked
const flushBlocklyEvents = () => {
  cy.window().then(
    (win) =>
      new Promise((resolve) => win.requestAnimationFrame(() => resolve())),
  );
  cy.tick(1);
};

describe("Classroom mode", () => {
  it("[Classroom] shows the join entry in the sidebar when logged out", () => {
    visitWith("/");
    cy.get('[data-testid="navbar-menu-button"]').click();
    cy.get('a[href="/classroom/join"]').should("be.visible");
    cy.get('a[href="/classroom"]').should("not.exist");
    cy.get('a[href="/classroom/my"]').should("not.exist");
  });

  it("[Classroom] student joins with code and nickname", () => {
    cy.intercept(api("POST", "**/classroom/join"), {
      body: {
        token: SESSION.token,
        classroom: SESSION.classroom,
        student: SESSION.student,
      },
    }).as("join");
    cy.intercept(api("GET", "**/classroom/me"), {
      body: {
        classroom: SESSION.classroom,
        student: SESSION.student,
        projects: [
          {
            _id: "p1",
            title: "Ampel",
            xml: EMPTY_XML,
            updatedAt: minutesAgo(5),
          },
        ],
      },
    }).as("me");

    visitWith("/classroom/join");
    cy.get('[data-testid="classroom-join-code"]')
      .type("k7mpq2")
      .should("have.value", "K7MPQ2");
    cy.get('[data-testid="classroom-join-nickname"]').type("Fuchs");
    cy.get('[data-testid="classroom-join-submit"]').click();

    cy.wait("@join")
      .its("request.body")
      .should("deep.equal", { code: "K7MPQ2", nickname: "Fuchs" });
    cy.wait("@me")
      .its("request.headers.authorization")
      .should("equal", "Bearer student-token");

    cy.location("pathname").should("equal", "/classroom/my");
    cy.get('[data-testid="classroom-project-card"]').should("contain", "Ampel");
    cy.get("#navbar-classroom").should("contain", "Fuchs");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("contain", "student-token");
  });

  it("[Classroom] shows an error for a wrong code", () => {
    cy.intercept(api("POST", "**/classroom/join"), {
      statusCode: 401,
      body: { message: "Invalid code or nickname." },
    }).as("join");

    visitWith("/classroom/join");
    cy.get('[data-testid="classroom-join-code"]').type("AAAAAA");
    cy.get('[data-testid="classroom-join-nickname"]').type("Fuchs");
    cy.get('[data-testid="classroom-join-submit"]').click();

    cy.wait("@join");
    cy.get('[data-testid="classroom-join-error"]').should("be.visible");
    cy.location("pathname").should("equal", "/classroom/join");
  });

  it("[Classroom] student saves a new project to the classroom", () => {
    cy.intercept(api("POST", "**/classroom/me/projects"), {
      statusCode: 201,
      body: {
        project: { _id: "p2", title: "Mein Projekt", xml: EMPTY_XML },
      },
    }).as("create");
    cy.intercept(api("GET", "**/classroom/me/projects/p2"), {
      body: {
        project: { _id: "p2", title: "Mein Projekt", xml: EMPTY_XML },
      },
    }).as("getProject");

    visitWith("/", asStudent);
    cy.get('[data-testid="classroom-save"]').click();
    cy.get('[data-testid="classroom-save-title"]')
      .should("not.have.value", "")
      .clear()
      .type("Wetterstation");
    cy.get('[role="dialog"]').should("contain", "Klasse 7b");
    cy.get('[data-testid="classroom-save-confirm"]').click();

    cy.wait("@create").then(({ request }) => {
      expect(request.headers.authorization).to.equal("Bearer student-token");
      expect(request.body.title).to.equal("Wetterstation");
      expect(request.body.xml).to.contain("<xml");
    });
    cy.wait("@getProject");
    cy.location("pathname").should("equal", "/classroom/my/p2");
  });

  it("[Classroom] student saves and renames an open project via the dialog", () => {
    cy.intercept(api("GET", "**/classroom/me/projects/p1"), {
      body: {
        project: {
          _id: "p1",
          title: "Ampel",
          xml: EMPTY_XML,
          updatedAt: minutesAgo(10),
        },
      },
    }).as("getProject");
    cy.intercept(api("PUT", "**/classroom/me/projects/p1"), (req) =>
      req.reply({
        body: {
          project: {
            _id: "p1",
            title: req.body.title,
            xml: req.body.xml,
            updatedAt: new Date().toISOString(),
          },
        },
      }),
    ).as("update");

    visitWith("/classroom/my/p1", asStudent);
    cy.wait("@getProject");
    // the save status is shown in the tooltip / aria-label of the button
    cy.get('[data-testid="classroom-save"]')
      .invoke("attr", "aria-label")
      .should("match", /Gespeichert|Saved/);
    // compile and save sit together in the main action group
    cy.get('[data-testid="toolbar-main-actions"]').within(() => {
      cy.get('button[aria-label="Compile code"]').should("be.visible");
      cy.get('[data-testid="classroom-save"]').should("be.visible");
    });

    cy.get('[data-testid="classroom-save"]').click();
    cy.get('[data-testid="classroom-save-title"]')
      .should("have.value", "Ampel")
      .clear()
      .type("Ampel 2");
    cy.get('[data-testid="classroom-save-confirm"]').click();

    cy.wait("@update").its("request.body.title").should("equal", "Ampel 2");
    cy.get('[role="dialog"]').should("not.exist");
    cy.get('[data-testid="workspace-name"]').should("contain", "Ampel 2");
  });

  it("[Classroom] save dialog stays open with the title when saving fails", () => {
    cy.intercept(api("POST", "**/classroom/me/projects"), {
      statusCode: 500,
      body: { message: "Server error" },
    }).as("create");

    visitWith("/", asStudent);
    cy.get('[data-testid="classroom-save"]').click();
    cy.get('[data-testid="classroom-save-title"]')
      .clear()
      .type("Wetterstation");
    cy.get('[data-testid="classroom-save-confirm"]').click();

    cy.wait("@create");
    cy.get('[role="dialog"]').should("be.visible");
    cy.get('[data-testid="classroom-save-title"]').should(
      "have.value",
      "Wetterstation",
    );
    cy.get('[data-testid="classroom-save-confirm"]').should("not.be.disabled");
    cy.location("pathname").should("equal", "/");
  });

  it("[Classroom] leaving from the navbar saves pending changes first", () => {
    const projectXml =
      '<xml xmlns="https://developers.google.com/blockly/xml"><block type="arduino_functions" id="setup-loop" deletable="false" x="27" y="16"></block></xml>';
    cy.intercept(api("GET", "**/classroom/me/projects/p1"), {
      body: {
        project: {
          _id: "p1",
          title: "Ampel",
          xml: projectXml,
          updatedAt: minutesAgo(10),
        },
      },
    }).as("getProject");
    cy.intercept(api("PUT", "**/classroom/me/projects/p1"), (req) =>
      req.reply({
        body: {
          project: {
            _id: "p1",
            title: "Ampel",
            xml: req.body.xml,
            updatedAt: new Date().toISOString(),
          },
        },
      }),
    ).as("update");

    visitWith("/classroom/my/p1", asStudent);
    cy.wait("@getProject");
    cy.get(".blocklyBlockCanvas > .blocklyDraggable").should("exist");
    // let the workspace finish loading the project
    cy.wait(500);

    // move the setup/loop block: a change that is not auto-saved yet
    dragFirstBlock();
    cy.get('[data-testid="classroom-save-unsaved"]').should("exist");

    cy.get('[data-testid="navbar-menu-button"]').click();
    cy.contains(
      ".MuiListItemButton-root",
      /Klassenraum verlassen|Leave classroom/,
    ).click();
    cy.get('[data-testid="classroom-leave-confirm"]').click();

    // the token is still there when the pending changes are saved
    cy.wait("@update").then(({ request }) => {
      expect(request.headers.authorization).to.equal("Bearer student-token");
      expect(request.body.xml).to.contain("arduino_functions");
    });
    cy.location("pathname").should("equal", "/classroom/join");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("be.null");
    cy.get("@update.all").should("have.length", 1);
  });

  it("[Classroom] undoing back to the loaded state after an auto-save is saved again", () => {
    const projectXml =
      '<xml xmlns="https://developers.google.com/blockly/xml"><block type="arduino_functions" id="setup-loop" deletable="false" x="27" y="16"></block></xml>';
    cy.intercept(api("GET", "**/classroom/me/projects/p1"), {
      body: {
        project: {
          _id: "p1",
          title: "Ampel",
          xml: projectXml,
          updatedAt: minutesAgo(10),
        },
      },
    }).as("getProject");
    cy.intercept(api("PUT", "**/classroom/me/projects/p1"), (req) =>
      req.reply({
        body: {
          project: {
            _id: "p1",
            title: "Ampel",
            xml: req.body.xml,
            updatedAt: new Date().toISOString(),
          },
        },
      }),
    ).as("update");

    visitWith("/classroom/my/p1", asStudent);
    cy.wait("@getProject");
    cy.get(".blocklyBlockCanvas > .blocklyDraggable").should("exist");
    // let the workspace finish loading the project
    cy.wait(500);
    // control the auto-save timer instead of waiting 30 s
    cy.clock(null, ["setTimeout", "clearTimeout"]);

    // change → auto-save
    dragFirstBlock();
    flushBlocklyEvents();
    cy.get('[data-testid="classroom-save-unsaved"]').should("exist");
    cy.tick(30 * 1000);
    cy.wait("@update").its("request.body.xml").as("movedXml");
    cy.get('[data-testid="classroom-save-unsaved"]').should("not.exist");

    // undo → back to the loaded state, which the server doesn't have anymore
    cy.get(".undoWorkspace").click();
    flushBlocklyEvents();
    cy.get('[data-testid="classroom-save-unsaved"]').should("exist");
    cy.tick(30 * 1000);
    cy.get("@movedXml").then((movedXml) => {
      cy.wait("@update")
        .its("request.body.xml")
        .should("contain", "arduino_functions")
        .and("not.equal", movedXml);
    });
    cy.get('[data-testid="classroom-save-unsaved"]').should("not.exist");
    cy.get("@update.all").should("have.length", 2);
  });

  it("[Classroom] leaving the classroom asks for confirmation", () => {
    cy.intercept(api("GET", "**/classroom/me"), {
      body: {
        classroom: SESSION.classroom,
        student: SESSION.student,
        projects: [],
      },
    }).as("me");

    visitWith("/classroom/my", asStudent);
    cy.wait("@me");

    // cancel keeps the session
    cy.get('[data-testid="classroom-leave"]').click();
    cy.get('[role="dialog"]')
      .contains("button", /Abbrechen|Cancel/)
      .click();
    cy.get('[role="dialog"]').should("not.exist");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("contain", "student-token");

    cy.get('[data-testid="classroom-leave"]').click();
    cy.get('[data-testid="classroom-leave-confirm"]').click();
    cy.location("pathname").should("equal", "/");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("be.null");
  });

  it("[Classroom] student is logged out when the nickname or classroom was removed", () => {
    cy.intercept(api("GET", "**/classroom/me"), {
      statusCode: 401,
      body: { message: "Classroom membership not found." },
    }).as("me");

    visitWith("/classroom/my", asStudent);
    cy.wait("@me");

    cy.location("pathname").should("equal", "/classroom/join");
    cy.get('[role="alert"]').should("be.visible");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("be.null");
  });

  it("[Classroom] student stays logged in on a 403", () => {
    // closing a classroom only blocks new joins; any other 403 must not end
    // the session (unsaved work would be lost)
    cy.intercept(api("GET", "**/classroom/me"), {
      statusCode: 403,
      body: { message: "Forbidden." },
    }).as("me");

    visitWith("/classroom/my", asStudent);
    cy.wait("@me");

    cy.location("pathname").should("equal", "/classroom/my");
    cy.window()
      .its("localStorage")
      .invoke("getItem", "classroomSession")
      .should("contain", "student-token");
  });

  it("[Classroom] creator sees students and their last change", () => {
    cy.intercept(api("GET", "**/user"), {
      body: {
        user: {
          email: "teacher@example.org",
          blocklyRole: "user",
          language: "de_DE",
          status: [],
        },
      },
    }).as("user");
    cy.intercept(api("GET", "**/classroom/c1"), {
      body: {
        classroom: {
          _id: "c1",
          name: "Klasse 7b",
          code: "K7MPQ2",
          closed: false,
          students: [
            {
              _id: "s1",
              nickname: "Fuchs",
              lastActivity: minutesAgo(3),
              projects: [
                {
                  _id: "p1",
                  title: "Ampel",
                  updatedAt: minutesAgo(3),
                },
              ],
            },
            { _id: "s2", nickname: "Eule", lastActivity: null, projects: [] },
          ],
        },
      },
    }).as("classroom");

    visitWith("/classroom/c1", { token: "teacher-token" });
    cy.wait("@classroom");

    cy.get('[data-testid="classroom-code"]').should("have.text", "K7MPQ2");
    cy.get('[data-testid="classroom-student-row"]').should("have.length", 2);
    cy.get('[data-testid="classroom-student-row"]')
      .first()
      .should("contain", "Fuchs")
      .find('[data-testid="classroom-student-activity"]')
      .invoke("text")
      .should("match", /3/);
    // changed 3 minutes ago -> active, never changed -> no status dot
    cy.get('[data-testid="classroom-student-row"]')
      .first()
      .find('[data-testid="classroom-student-status"]')
      .should("have.attr", "data-active", "true");
    cy.get('[data-testid="classroom-student-row"]')
      .last()
      .find('[data-testid="classroom-student-status"]')
      .should("not.exist");

    // expand the projects of the first student
    cy.get('[data-testid="classroom-student-row"]')
      .first()
      .find("button")
      .first()
      .click();
    cy.get('a[href="/classroom/c1/project/p1"]').should("be.visible");

    // a click on the row itself collapses and expands it as well
    cy.contains('[data-testid="classroom-student-row"]', "Fuchs").click();
    cy.get('a[href="/classroom/c1/project/p1"]').should("not.exist");
    cy.contains('[data-testid="classroom-student-row"]', "Fuchs").click();
    cy.get('[data-testid="classroom-student-project"]')
      .should("have.length", 1)
      .and("contain", "Ampel");
  });

  it("[Classroom] creator tour opens only on click", () => {
    cy.intercept(api("GET", "**/user"), {
      body: {
        user: {
          email: "teacher@example.org",
          blocklyRole: "user",
          language: "de_DE",
          status: [],
        },
      },
    });
    cy.intercept(api("GET", "**/classroom/c1"), {
      body: {
        classroom: {
          _id: "c1",
          name: "Klasse 7b",
          code: "K7MPQ2",
          closed: false,
          students: [],
        },
      },
    }).as("classroom");

    // the tour never opens by itself, only from the header button
    visitWith("/classroom/c1", { token: "teacher-token" });
    cy.wait("@classroom");
    cy.get('[data-testid="classroom-code"]').should("be.visible");
    cy.get(".classroom-tour").should("not.exist");
    cy.get('[data-testid="classroom-tour"]').click();
    cy.get(".classroom-tour").should("be.visible");
    cy.get(".classroom-tour .reactour__close").click();
    cy.get(".classroom-tour").should("not.exist");
  });

  it("[Classroom] classroom list explains why to create a classroom", () => {
    cy.intercept(api("GET", "**/user"), {
      body: {
        user: {
          email: "teacher@example.org",
          blocklyRole: "user",
          language: "de_DE",
          status: [],
        },
      },
    });
    cy.intercept(api("GET", "**/classroom"), {
      body: { classrooms: [] },
    }).as("classrooms");

    // the tour never opens by itself; on click it starts with the "why"
    visitWith("/classroom", { token: "teacher-token" });
    cy.wait("@classrooms");
    cy.get('[data-testid="classroom-new"]').should("be.visible");
    cy.get(".classroom-list-tour").should("not.exist");
    cy.get('[data-testid="classroom-list-tour"]').click();
    cy.get(".classroom-list-tour")
      .should("be.visible")
      .find("li")
      .should("have.length", 4);
    cy.get(".classroom-list-tour .reactour__close").click();
    cy.get(".classroom-list-tour").should("not.exist");
  });
});
