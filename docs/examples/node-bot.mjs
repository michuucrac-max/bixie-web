// Minimal independent Matador HTTP and Gateway example.
// Install dependencies with: npm install dotenv ws
import "dotenv/config";
import WebSocket from "ws";

const token = process.env.MATADOR_TOKEN;
const baseUrl = new URL(process.env.MATADOR_URL || "https://matador.chat");
if (!token) throw new Error("Set MATADOR_TOKEN in your environment.");

const apiBase = new URL("/api/v1/", baseUrl);
const gatewayUrl = new URL("/api/v1/gateway", baseUrl);
gatewayUrl.protocol = gatewayUrl.protocol === "https:" ? "wss:" : "ws:";

async function request(path, options = {}) {
  const response = await fetch(new URL(path.replace(/^\/+/, ""), apiBase), {
    method: options.method || "GET",
    headers: {
      Authorization: "Bot " + token,
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {})
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  });
  const raw = await response.text();
  const data = raw ? JSON.parse(raw) : null;
  if (!response.ok) {
    const error = new Error(data?.message || "Matador request failed");
    error.status = response.status;
    error.code = data?.code || "matador_api_error";
    throw error;
  }
  return data;
}

async function sendMessage(channelId, content) {
  return request("channels/" + encodeURIComponent(String(channelId)) + "/messages", {
    method: "POST",
    body: { content }
  });
}

const bot = await request("bot");
console.log("Authenticated with Matador.");

const socket = new WebSocket(gatewayUrl, {
  headers: { Authorization: "Bot " + token },
  handshakeTimeout: 15000,
  perMessageDeflate: false
});

socket.on("open", () => console.log("Gateway connected."));
socket.on("message", raw => {
  let packet;
  try {
    packet = JSON.parse(raw.toString());
  } catch {
    console.error("Ignored an invalid Gateway packet.");
    return;
  }
  if (!packet || typeof packet.t !== "string") return;

  if (packet.t === "READY") {
    console.log("READY received.");
    return;
  }

  if (packet.t === "MESSAGE_CREATE") {
    const message = packet.d || {};
    const authorId = String(message.author?.id || message.author_id || "");
    if (authorId === String(bot.id || "")) return;
    if (String(message.content || "").trim().toLowerCase() === "ping" && message.channel_id) {
      void sendMessage(message.channel_id, "Pong.").catch(error => {
        console.error("Could not send the message:", error.status || error.code || error.message);
      });
    }
  }
});

socket.on("error", error => console.error("Gateway error:", error.message));
socket.on("close", (code) => console.warn("Gateway closed:", code));

function stop() {
  if (socket.readyState === WebSocket.OPEN) socket.close(1000, "Bot shutdown");
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
