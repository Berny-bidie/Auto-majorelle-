export default function handler(_req, res) {
  res.status(503).json({ error: "Serverless bundle is being built" });
}
