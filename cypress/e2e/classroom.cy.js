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
    cy.get('[data-testid="classroom-save-status"]').should("be.visible");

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

  it("[Classroom] student is logged out when the nickname was removed", () => {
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

    // expand the projects of the first student
    cy.get('[data-testid="classroom-student-row"]')
      .first()
      .find("button")
      .first()
      .click();
    cy.get('a[href="/classroom/c1/project/p1"]').should("be.visible");
  });
});
