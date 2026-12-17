import { describe, it, expect, beforeEach, vi } from "vitest";
import api, { ApiError } from "../shared/api/client";

describe("API Client", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("sends httpOnly cookie credentials without reading admin_token from localStorage", async () => {
    localStorage.setItem("admin_token", "should-be-ignored");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ success: true }),
    });
    global.fetch = fetchMock;

    const result = await api.get("/test-endpoint");
    expect(result).toEqual({ success: true });
    expect(fetchMock).toHaveBeenCalled();
    const callOptions = fetchMock.mock.calls[0][1];
    expect(callOptions.credentials).toBe("include");
    expect(callOptions.headers.Authorization).toBeUndefined();
  });

  it("dispatches auth:unauthorized event on 401 responses for protected endpoints only", async () => {
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ success: false, error: "Session expired" }),
    });

    await expect(api.get("/products")).rejects.toThrowError("Session expired");
    expect(listener).toHaveBeenCalledTimes(1);

    await expect(api.post("/auth/login", { username: "a", password: "b" })).rejects.toThrowError(
      "Session expired"
    );
    await expect(api.get("/auth/me")).rejects.toThrowError("Session expired");
    expect(listener).toHaveBeenCalledTimes(1);

    window.removeEventListener("auth:unauthorized", listener);
  });

  it("appends query params cleanly to URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ items: [] }),
    });
    global.fetch = fetchMock;

    await api.get("/products", { params: { category: "valves", page: 2 } });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/products?category=valves&page=2",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("throws ApiError with status and message when response is not ok", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ success: false, error: "Resource not found" }),
    });
    global.fetch = fetchMock;

    await expect(api.get("/missing")).rejects.toThrowError("Resource not found");
    try {
      await api.get("/missing");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.statusCode).toBe(404);
    }
  });

  it("handles POST request with JSON body serialization", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ id: 123, status: "created" }),
    });
    global.fetch = fetchMock;

    const payload = { name: "Test Item", quantity: 5 };
    const result = await api.post("/items", payload);
    expect(result).toEqual({ id: 123, status: "created" });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/items",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(payload),
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
      })
    );
  });

  it("normalizes validation error details from API responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        error: "Validation failed",
        details: [{ field: "email", message: "Invalid email" }],
      }),
    });
    global.fetch = fetchMock;

    try {
      await api.post("/submit", {});
      expect.fail("Should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(400);
      expect(err.message).toBe("Validation failed");
      expect(err.details).toEqual([{ field: "email", message: "Invalid email" }]);
    }
  });
});
