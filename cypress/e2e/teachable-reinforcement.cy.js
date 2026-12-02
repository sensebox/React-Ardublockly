/// <reference types="cypress" />

// Reinforcement learning tool (/teachable/reinforcement): the user plays rock
// paper scissors against an agent and rates its responses.
// Uses data-testids only, so the tests work in both UI languages.
describe("Teachable reinforcement learning – rock paper scissors", () => {
  const MOVES = ["rock", "paper", "scissors"];

  const playRound = (userMove, rating) => {
    cy.get(`[data-testid="rps-move-${userMove}"]`).should("be.enabled").click();
    cy.get('[data-testid="rps-agent-image"]').should(
      "have.attr",
      "data-phase",
      "thinking",
    );
    cy.get('[data-testid="rps-user-move"]').should("be.visible");
    // The rate buttons only appear shortly after the agent revealed its move
    cy.get('[data-testid="rps-agent-image"]', { timeout: 5000 }).should(
      "have.attr",
      "data-phase",
      "rate",
    );
    cy.get(`[data-testid="rps-rate-${rating}"]`).should("not.be.visible");
    cy.get(`[data-testid="rps-rate-${rating}"]`).should("be.visible");
    return cy
      .get('[data-testid="rps-agent-image"]')
      .should("have.attr", "data-phase", "rate")
      .invoke("attr", "data-agent-move")
      .then((agentMove) => {
        cy.get('[data-testid="rps-agent-image"]')
          .should("have.attr", "src")
          .and("include", `rps-${agentMove}-neutral.png`);
        // Only the chosen response is circled in the beliefs
        MOVES.forEach((u) =>
          MOVES.forEach((a) =>
            cy
              .get(`[data-testid="rps-belief-${u}-${a}"]`)
              .should(
                "have.css",
                "outline-width",
                u === userMove && a === agentMove ? "2px" : "0px",
              ),
          ),
        );
        cy.get(`[data-testid="rps-rate-${rating}"]`).click();
        cy.get('[data-testid="rps-agent-image"]')
          .should("have.attr", "src")
          .and(
            "include",
            `rps-${agentMove}-${rating === "good" ? "happy" : "sad"}.png`,
          );
        return cy.wrap(agentMove);
      });
  };

  beforeEach(() => {
    cy.visit("/teachable/reinforcement");
    cy.get('[data-testid="rps-beliefs"]', { timeout: 15000 }).should(
      "be.visible",
    );
  });

  it("[Teachable] shows the untrained beliefs and the ready agent", () => {
    MOVES.forEach((userMove) => {
      MOVES.forEach((agentMove) => {
        cy.get(`[data-testid="rps-belief-${userMove}-${agentMove}"]`).should(
          "contain.text",
          "33 %",
        );
      });
    });
    cy.get('[data-testid="rps-agent-image"]')
      .should("have.attr", "src")
      .and("include", "rps-ready.png");
    MOVES.forEach((move) =>
      cy.get(`[data-testid="rps-move-${move}"]`).should("be.enabled"),
    );
  });

  it("[Teachable] a good rating strengthens the response", () => {
    playRound("rock", "good").then((agentMove) => {
      cy.get(`[data-testid="rps-belief-rock-${agentMove}"]`).should(
        "contain.text",
        "67 %",
      );
      MOVES.filter((m) => m !== agentMove).forEach((other) =>
        cy
          .get(`[data-testid="rps-belief-rock-${other}"]`)
          .should("contain.text", "17 %"),
      );
      // Other rows are unaffected
      cy.get(`[data-testid="rps-belief-paper-${agentMove}"]`).should(
        "contain.text",
        "33 %",
      );
    });

    // Back to ready after the feedback
    cy.get('[data-testid="rps-agent-image"]', { timeout: 5000 })
      .should("have.attr", "src")
      .and("include", "rps-ready.png");
    cy.get('[data-testid="rps-move-rock"]').should("be.enabled");
    cy.get('[data-testid="rps-user-move"]').should("not.exist");
  });

  it("[Teachable] a bad rating weakens the response and reset restores", () => {
    playRound("scissors", "bad").then((agentMove) => {
      cy.get(`[data-testid="rps-belief-scissors-${agentMove}"]`).should(
        "contain.text",
        "17 %",
      );
      MOVES.filter((m) => m !== agentMove).forEach((other) =>
        cy
          .get(`[data-testid="rps-belief-scissors-${other}"]`)
          .should("contain.text", "42 %"),
      );

      cy.get('[data-testid="rps-reset"]').click();
      cy.get(`[data-testid="rps-belief-scissors-${agentMove}"]`).should(
        "contain.text",
        "33 %",
      );
      cy.get('[data-testid="rps-move-scissors"]').should("be.enabled");
    });
  });

  it("[Teachable] explains the rating only the first time", () => {
    cy.get('[data-testid="rps-rating-hint"]').should("not.be.visible");
    cy.get('[data-testid="rps-move-rock"]').click();
    cy.get('[data-testid="rps-rate-good"]', { timeout: 5000 }).should(
      "be.visible",
    );
    cy.get('[data-testid="rps-rating-hint"]').should("be.visible");
    cy.get('[data-testid="rps-rate-good"]').click();

    cy.get('[data-testid="rps-move-paper"]', { timeout: 5000 }).click();
    cy.get('[data-testid="rps-rate-good"]', { timeout: 5000 }).should(
      "be.visible",
    );
    cy.get('[data-testid="rps-rating-hint"]').should("not.exist");

    // A reset agent starts over, so the hint is shown again
    cy.get('[data-testid="rps-reset"]').click();
    cy.get('[data-testid="rps-move-rock"]').click();
    cy.get('[data-testid="rps-rate-good"]', { timeout: 5000 }).should(
      "be.visible",
    );
    cy.get('[data-testid="rps-rating-hint"]').should("be.visible");
  });

  it("[Teachable] is linked from the machine learning page", () => {
    cy.visit("/teachable");
    cy.get('a[href="/teachable/reinforcement"]').click();
    cy.location("pathname").should("eq", "/teachable/reinforcement");
    cy.get('[data-testid="rps-beliefs"]').should("be.visible");
  });
});
