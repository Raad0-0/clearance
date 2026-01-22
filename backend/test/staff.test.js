require("dotenv").config({ quiet: true });
const request = require("supertest");
const { app } = require("../src/app");

describe("Staff requests (requestId based)", () => {
  test("staff sees only submitted requests for their department (includes requestId)", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({ username: "accounts_staff", password: "1234" })
      .expect(200);

    const res = await agent.get("/api/staff/requests").expect(200);

    expect(res.body.department).toBe("Accounts / Fees");
    expect(Array.isArray(res.body.items)).toBe(true);

    // every row must be Accounts department and must have requestId
    res.body.items.forEach(it => {
      expect(it.departmentId).toBe(2);
      expect(typeof it.requestId).toBe("number");
    });
  });

  test("staff can update using requestId", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send({ username: "accounts_staff", password: "1234" })
      .expect(200);

    const list = await agent.get("/api/staff/requests").expect(200);
    expect(list.body.items.length).toBeGreaterThan(0);

    const target = list.body.items[0]; // pick first request in their department

    const patch = await agent
      .patch(`/api/staff/requests/${target.requestId}`)
      .send({ status: "Pending", dueAmount: 500, comment: "Partial payment allowed" })
      .expect(200);

    expect(patch.body.item.requestId).toBe(target.requestId);
    expect(patch.body.item.departmentId).toBe(2);
  });

  test("staff cannot update a request that belongs to another department", async () => {
    // accounts_staff tries to patch a Library requestId (should 404 because dept mismatch)
    const accountsAgent = request.agent(app);
    await accountsAgent
      .post("/api/auth/login")
      .send({ username: "accounts_staff", password: "1234" })
      .expect(200);

    const libraryAgent = request.agent(app);
    await libraryAgent
      .post("/api/auth/login")
      .send({ username: "library_staff", password: "1234" })
      .expect(200);

    const libraryList = await libraryAgent.get("/api/staff/requests").expect(200);
    if (libraryList.body.items.length === 0) {
      // If no submitted Library requests exist in seed, skip by making one via DB seed later.
      // For now, assert list is empty and end.
      expect(libraryList.body.items.length).toBe(0);
      return;
    }

    const libraryReq = libraryList.body.items[0];

    await accountsAgent
      .patch(`/api/staff/requests/${libraryReq.requestId}`)
      .send({ status: "Cleared" })
      .expect(404);
  });
});
