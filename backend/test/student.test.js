require("dotenv").config();
const request = require("supertest");
const { app } = require("../src/app");

describe("Student clearance", () => {
  test("student can see all departments", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({ username: "student1", password: "1234" })
      .expect(200);

    const res = await agent.get("/api/student/clearance").expect(200);
    expect(res.body.items.length).toBe(5);
  });

  test("staff cannot access student route", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({ username: "accounts_staff", password: "1234" })
      .expect(200);

    await agent.get("/api/student/clearance").expect(403);
  });
});
