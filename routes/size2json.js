import { Router } from "express";

const router = Router();
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

router.post("/", async (req, res) => {
  if (!req.is("multipart/form-data")) {
    return res.status(415).send("Ожидается multipart/form-data");
  }

  let buffer;
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_UPLOAD_SIZE) {
        return res.status(413).send("Файл слишком большой");
      }
      chunks.push(chunk);
    }

    const formRequest = new Request("http://localhost/size2json", {
      method: "POST",
      headers: { "content-type": req.headers["content-type"] },
      body: Buffer.concat(chunks),
    });
    const image = (await formRequest.formData()).get("image");
    if (image instanceof File) buffer = Buffer.from(await image.arrayBuffer());
  } catch {
    return res.status(400).send("Некорректная форма");
  }

  if (
    !buffer ||
    buffer.length < 24 ||
    buffer.toString("hex", 0, 8) !== "89504e470d0a1a0a"
  ) {
    return res.status(400).send("Отправьте PNG-файл в поле image");
  }

  res.json({
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  });
});

export default router;
