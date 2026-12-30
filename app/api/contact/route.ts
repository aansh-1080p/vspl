import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { contact } from "../../contact";
import { fileError, maxBytes } from "../../contact-us/upload";
import { products } from "../../products/catalog";

export const runtime = "nodejs";
const choices = new Set<string>([
  ...products.map((p) => p.name),
  "Structural parts",
  "Other or custom part",
]);
const limit = maxBytes + 64 * 1024;
const error = (message: string, status = 400) =>
  Response.json({ error: message }, { status });

async function readForm(request: Request) {
  // Bound multipart bodies even when the client streams without Content-Length.
  const reader = request.body!.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new Response(Buffer.concat(chunks), {
    headers: { "Content-Type": request.headers.get("content-type")! },
  }).formData();
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    origin &&
    (!URL.canParse(origin) ||
      new URL(origin).host !== request.headers.get("host"))
  ) {
    return error("Invalid origin.", 403);
  }
  if (
    !request.body ||
    !request.headers.get("content-type")?.startsWith("multipart/form-data")
  )
    return error("Invalid form.");
  if (Number(request.headers.get("content-length")) > limit)
    return error("Choose a file no larger than 4 MB.", 413);
  let data;
  try {
    data = await readForm(request);
  } catch {
    return error("Please check the form and try again.");
  }
  if (!data) return error("Choose a file no larger than 4 MB.", 413);
  const text = (key: string) => String(data.get(key) ?? "").trim();
  const name = text("name"),
    email = text("email"),
    product = text("product"),
    message = text("message");
  if (
    !name ||
    name.length > 100 ||
    /[\r\n]/.test(name) ||
    email.length > 254 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
  )
    return error("Enter your name and a valid email address.");
  if (!choices.has(product) || !message || message.length > 3000)
    return error("Select a product and describe your requirements.");

  let attachment;
  const drawing = data.get("drawing");
  if (drawing instanceof File && drawing.name) {
    const issue = fileError(drawing);
    if (issue) return error(issue);
    const bytes = Buffer.from(await drawing.arrayBuffer());
    const ext = drawing.name.toLowerCase().split(".").pop()!;
    const signature =
      ext === "pdf"
        ? "255044462d"
        : ext === "png"
          ? "89504e470d0a1a0a"
          : "ffd8ff";
    if (
      !bytes
        .subarray(0, signature.length / 2)
        .equals(Buffer.from(signature, "hex"))
    )
      return error("The file contents do not match the selected format.");
    attachment = {
      filename: "drawing." + ext,
      content: bytes.toString("base64"),
    };
  }
  const id = randomUUID();
  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_INBOX } = process.env;
  try {
    if (RESEND_API_KEY && CONTACT_FROM) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          from: CONTACT_FROM,
          to: [process.env.CONTACT_TO || "kumartrilokin@rediffmail.com"],
          reply_to: email,
          subject: "VSPL enquiry — " + product,
          text: [name, email, product, message].join("\n\n"),
          attachments: attachment ? [attachment] : undefined,
        }),
      });
      if (response.ok) return Response.json({ ok: true });
    } else if (CONTACT_INBOX || process.env.NODE_ENV === "development") {
      const dir = CONTACT_INBOX || join(process.cwd(), ".contact-inbox");
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await writeFile(
        join(dir, id + ".json"),
        JSON.stringify({
          id,
          received: new Date(),
          name,
          email,
          product,
          message,
          attachment,
        }),
        { flag: "wx", mode: 0o600 },
      );
      return Response.json({ ok: true, local: !CONTACT_INBOX });
    }
  } catch {
    console.error("Contact delivery failed", id);
  }
  return error(
    "We couldn’t submit your enquiry. Please email " +
      contact.email +
      " directly.",
    503,
  );
}
