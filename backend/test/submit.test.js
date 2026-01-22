require("dotenv").config();
const request = require("supertest");
const { app } = require("../src/app");

describe("Student submit", () => {
  test("student can submit to a department", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({ username: "student2", password: "1234" })
      .expect(200);

    // submit to Library (dept 1)
    const res = await agent.post("/api/student/submit/1").send({}).expect(200);
    expect(res.body.item.isSubmitted).toBe(true);
    expect(res.body.item.status).toBe("Pending");
  });
});
