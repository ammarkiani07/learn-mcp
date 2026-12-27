import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

const MCP_URL = "https://example.com/mcp";

const ToolResultSchema = z.object({
	content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
	structuredContent: z
		.object({
			greeting: z.string().optional(),
			time: z.string().optional(),
			timezone: z.string().optional(),
			iso: z.string().optional(),
		})
		.optional(),
	isError: z.boolean().optional(),
});

const JsonRpcResponseSchema = z.object({
	jsonrpc: z.literal("2.0"),
	id: z.union([z.number(), z.string(), z.null()]),
	result: ToolResultSchema.optional(),
	error: z.object({ code: z.number(), message: z.string() }).optional(),
});

type JsonRpcResponse = z.infer<typeof JsonRpcResponseSchema>;
type ToolArgs = { name: string } | { timezone: string };

function parseReply(text: string): JsonRpcResponse {
	const raw: unknown = JSON.parse(text);
	return JsonRpcResponseSchema.parse(raw);
}

async function callTool(id: number, name: string, args: ToolArgs): Promise<JsonRpcResponse> {
	const response = await exports.default.fetch(MCP_URL, {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": "tools/call",
			"mcp-name": name,
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name,
				arguments: args,
				// Per-request envelope introduced by the 2026-07-28 revision:
				// protocol version and client capabilities travel with every call.
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientCapabilities": {},
					"io.modelcontextprotocol/clientInfo": {
						name: "step-01-test",
						version: "1.0.0",
					},
				},
			},
		}),
	});

	const contentType = response.headers.get("content-type") ?? "";
	const body = await response.text();
	expect(response.status, body).toBe(200);

	if (contentType.includes("text/event-stream")) {
		const dataLines = body
			.split("\n")
			.filter((line) => line.startsWith("data:"))
			.map((line) => line.slice("data:".length).trim())
			.filter(Boolean);
		const last = dataLines.at(-1);
		expect(last, body).toBeDefined();
		if (last === undefined) {
			throw new Error(`No data in event stream: ${body}`);
		}
		return parseReply(last);
	}

	return parseReply(body);
}

describe("learn-mcp-step-01", () => {
	it("greets a person by name", async () => {
		const reply = await callTool(1, "greet", { name: "Ammar" });
		expect(reply.error).toBeUndefined();
		expect(reply.result?.content?.[0]?.text).toContain("Ammar");
		expect(reply.result?.structuredContent).toEqual({
			greeting: "Hello, Ammar! Welcome to Stockroom.",
		});
	});

	it("returns the current time in a requested time zone", async () => {
		const reply = await callTool(2, "get_time", { timezone: "Asia/Karachi" });
		expect(reply.error).toBeUndefined();
		expect(reply.result?.structuredContent?.timezone).toBe("Asia/Karachi");
		expect(typeof reply.result?.structuredContent?.iso).toBe("string");
	});

	it("returns a clear error for an unknown time zone", async () => {
		const reply = await callTool(3, "get_time", { timezone: "Mars/Olympus" });
		expect(reply.error).toBeUndefined();
		expect(reply.result?.isError).toBe(true);
		expect(reply.result?.content?.[0]?.text).toContain("Unknown time zone");
	});

	it("keeps concurrent greet requests separate (stateless server)", async () => {
		const names = Array.from({ length: 20 }, (_, index) => `user-${index}`);
		const replies = await Promise.all(
			names.map((name, index) => callTool(index + 1, "greet", { name })),
		);

		replies.forEach((reply, index) => {
			expect(reply.id).toBe(index + 1);
			expect(reply.error).toBeUndefined();
			expect(reply.result?.structuredContent).toEqual({
				greeting: `Hello, ${names[index]}! Welcome to Stockroom.`,
			});
		});
	});
});
