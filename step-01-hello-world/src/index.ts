import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const GreetInput = z.object({
	name: z.string().min(1).max(100).describe("The name of the person to greet"),
});

const GreetOutput = z.object({
	greeting: z.string(),
});

const GetTimeInput = z.object({
	timezone: z
		.string()
		.min(1)
		.max(64)
		.optional()
		.describe("IANA time zone name, such as Asia/Karachi or Europe/London. Defaults to UTC."),
});

const GetTimeOutput = z.object({
	time: z.string(),
	timezone: z.string(),
	iso: z.string(),
});

// Builds a fresh MCP server for one request. Nothing about a request is kept
// in module scope, so concurrent requests can never see each other's data.
function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "1.0.0",
	});

	server.registerTool(
		"greet",
		{
			title: "Greet a person",
			description:
				"Return a friendly greeting for a person by name. Use when the user asks you to greet or welcome someone.",
			inputSchema: GreetInput,
			outputSchema: GreetOutput,
			annotations: {
				readOnlyHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async ({ name }) => {
			const output = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
			return {
				content: [{ type: "text", text: output.greeting }],
				structuredContent: output,
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time in an IANA time zone, such as Asia/Karachi. Use this for questions like 'what time is it in Lahore?'. Defaults to UTC when no timezone is given.",
			inputSchema: GetTimeInput,
			outputSchema: GetTimeOutput,
			annotations: {
				readOnlyHint: true,
				idempotentHint: false,
				openWorldHint: false,
			},
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";
			const now = new Date();
			let formatter: Intl.DateTimeFormat;
			try {
				formatter = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				});
			} catch {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown time zone "${zone}". Use an IANA name such as Asia/Karachi or UTC.`,
						},
					],
				};
			}
			const output = {
				time: formatter.format(now),
				timezone: zone,
				iso: now.toISOString(),
			};
			return {
				content: [{ type: "text", text: `${output.time} (${zone})` }],
				structuredContent: output,
			};
		},
	);

	return server;
}

// One stateless handler for the Worker's lifetime; it holds no request data.
const handler = createMcpHandler(createServer);

export default {
	fetch(request, env, ctx) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
