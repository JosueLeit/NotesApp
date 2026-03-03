import { apiFetch, ensureCsrfCookie, ApiError } from "@/lib/api";

function mockFetchOnce(response: Partial<Response>) {
  global.fetch = jest.fn(async () => response as Response) as any;
}

describe("apiFetch", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns parsed JSON on success", async () => {
    mockFetchOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ ok: true }),
      text: async () => "",
    });

    const data = await apiFetch<{ ok: boolean }>("/api/test", {
      method: "GET",
    });

    expect(data).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalled();
  });

  it("throws ApiError with parsed JSON on failure", async () => {
    mockFetchOnce({
      ok: false,
      status: 401,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ detail: "Unauthorized" }),
      text: async () => "",
    });

    await expect(apiFetch("/api/test", { method: "GET" })).rejects.toBeInstanceOf(
      ApiError
    );
  });

  it("throws ApiError and keeps text body if JSON parse fails", async () => {
    mockFetchOnce({
      ok: false,
      status: 500,
      headers: new Headers({ "content-type": "text/plain" }),
      json: async () => {
        throw new Error("no json");
      },
      text: async () => "Server error",
    });

    try {
      await apiFetch("/api/test", { method: "GET" });
      throw new Error("Expected to throw");
    } catch (e: any) {
      expect(e).toBeInstanceOf(ApiError);
      expect(e.status).toBe(500);
      expect(e.body).toBe("Server error");
    }
  });
});

describe("ensureCsrfCookie", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("calls csrf endpoint", async () => {
    mockFetchOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ ok: true }),
      text: async () => "",
    });

    await ensureCsrfCookie();
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/csrf\/?$/),
      expect.objectContaining({ credentials: "include", method: "GET" })
    );
  });
});