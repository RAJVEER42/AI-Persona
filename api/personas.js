import { personas } from "../backend/src/personas.js";

export default function handler(_req, res) {
  res.status(200).json(
    Object.values(personas).map(({ id, name, title }) => ({
      id,
      name,
      title
    }))
  );
}
