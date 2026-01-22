require("dotenv").config();
const request = require("supertest");
const { app } = require("../src/app");

describe("Auth", () => {
  test("login -> me -> logout -> me(null)", async () => {
    const agent = request.agent(app); // keeps cookies across calls [web:250]

    await agent
      .post("/api/auth/login")
      .send({ username: "student1", password: "1234" })
      .expect(200);

    const me1 = await agent.get("/api/auth/me").expect(200);
    expect(me1.body.user.username).toBe("student1");

    await agent.post("/api/auth/logout").send({}).expect(200);

    const me2 = await agent.get("/api/auth/me").expect(200);
    expect(me2.body.user).toBe(null);
  });
});
