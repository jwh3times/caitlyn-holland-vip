import http from "node:http";
import https from "node:https";
import { buffer } from "node:stream/consumers";

/**
 * A GET that sends its headers as given and follows no redirect. fetch sets the browser's own
 * `Sec-Fetch-*` headers itself, over any the caller asks for.
 * @type {import("./smoke.mjs").FetchRequest}
 */
export async function plainRequest(url, { headers = {}, signal } = {}) {
  const { get } = url.protocol === "http:" ? http : https;
  const message = await new Promise((resolve, reject) => {
    get(url, { headers: Object.fromEntries(new Headers(headers)), signal }, resolve).on(
      "error",
      reject
    );
  });
  const body = await buffer(message);
  const received = new Headers();
  for (const [name, values] of Object.entries(message.headersDistinct))
    for (const value of values) received.append(name, value);
  // A Response with one of these statuses may hold no body, not even an empty one.
  const empty = [204, 205, 304].includes(message.statusCode);
  return new Response(empty ? null : body, { status: message.statusCode, headers: received });
}
