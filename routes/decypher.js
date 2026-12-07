import { Router } from "express";
import { privateDecrypt, constants } from "node:crypto";

const router = Router();
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

router.post("/", async (req, res) => {
  if (!req.is("multipart/form-data")) {
    return res.status(415).type("text/plain").send("Ожидается multipart/form-data");
  }

  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_UPLOAD_SIZE) {
        return res.status(413).type("text/plain").send("Файлы слишком большие");
      }
      chunks.push(chunk);
    }

    const formRequest = new Request("http://localhost/decypher", {
      method: "POST",
      headers: { "content-type": req.headers["content-type"] },
      body: Buffer.concat(chunks),
    });
    const form = await formRequest.formData();
    const keyFile = form.get("key");
    const secretFile = form.get("secret");

    if (!(keyFile instanceof File) || !(secretFile instanceof File)) {
      return res.status(400).type("text/plain").send("Нужны файлы key и secret");
    }

    const key = Buffer.from(await keyFile.arrayBuffer());
    const secret = Buffer.from(await secretFile.arrayBuffer());
    const result = privateDecrypt(
      { key, padding: constants.RSA_PKCS1_OAEP_PADDING },
      secret,
    );

    res.type("text/plain").send(result.toString("utf8"));
  } catch {
    res.status(400).type("text/plain").send("Ошибка расшифровки");
  }
});

export default router;
