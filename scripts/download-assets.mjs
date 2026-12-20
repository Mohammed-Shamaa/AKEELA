import { mkdir, writeFile } from "node:fs/promises";
await mkdir("public/images", { recursive: true });
await mkdir("public/fonts", { recursive: true });
const assets = {
  "images/hero.jpg":
    "https://images.unsplash.com/photo-1768812910769-d037b90aee77?w=1000&auto=format&fit=crop&q=85",
  "images/falafel.jpg":
    "https://images.unsplash.com/photo-1768812910769-d037b90aee77?w=700&auto=format&fit=crop&q=85",
  "images/hummus.jpg":
    "https://images.unsplash.com/photo-1637949385162-e416fb15b2ce?w=700&auto=format&fit=crop&q=85",
  "images/sandwich.jpg":
    "https://images.unsplash.com/photo-1561651823-34feb02250e4?w=700&auto=format&fit=crop&q=85",
  "images/foul.jpg":
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Ful_Medames.JPG/960px-Ful_Medames.JPG",
  "images/fries.jpg":
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700&auto=format&fit=crop&q=85",
  "images/tea.jpg":
    "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=700&auto=format&fit=crop&q=85",
  "fonts/tajawal-regular.ttf":
    "https://fonts.gstatic.com/s/tajawal/v12/Iura6YBj_oCad4k1rzY.ttf",
  "fonts/tajawal-bold.ttf":
    "https://fonts.gstatic.com/s/tajawal/v12/Iurf6YBj_oCad4k1l4qkLrY.ttf",
};
await Promise.all(
  Object.entries(assets).map(async ([path, url]) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Asset ${path}: ${res.status}`);
    await writeFile(`public/${path}`, Buffer.from(await res.arrayBuffer()));
    console.log(`Saved ${path}`);
  }),
);
