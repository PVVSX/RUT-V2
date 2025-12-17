import localforage from "localforage";
import { portfolioAlbums } from "@/data/portfolio";
import defaultProfileImage from "@/assets/about/profile-Main.png";
import sampleNewsImage from "@/assets/news/workshop-1.jpg";

type StoredPhoto = {
  id: string;
  filename: string;
  src: string;
  createdAt: number;
};

type StoredAlbum = {
  id: string;
  title: string;
  category: string;
  folderName: string;
  photos: StoredPhoto[];
};

type StoredNews = {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  details: string[];
  image?: string;
};

type StoredAbout = {
  name: string;
  title: string;
  profileImage?: string;
  artistStatement: string;
  biography: string;
  exhibitions: string[];
};

type StoredMessage = {
  id: string;
  date: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
};

const API_BASE = (import.meta.env.VITE_API_URL ?? "http://localhost:3001/api").replace(/\/$/, "");
const USE_LOCAL = (import.meta.env.VITE_OFFLINE_MODE ?? "true") !== "false";

const stateStore = localforage.createInstance({
  name: "gallery-offline",
  storeName: "state",
});

const defaultAbout: StoredAbout = {
  name: "Photographer Name",
  title: "Photographer",
  profileImage: defaultProfileImage,
  artistStatement: "Tell the story behind your work. You can edit this in Admin.",
  biography: "Add your biography here via the Admin page.",
  exhibitions: [],
};

const defaultNewsImage = sampleNewsImage;
const defaultNews: StoredNews[] = [
  {
    id: "seed-1",
    title: "Welcome to your portfolio",
    date: new Date().toLocaleDateString(),
    excerpt: "Add or edit news in the Admin page. This item is stored locally and won't affect other people.",
    details: [],
    image: defaultNewsImage,
  },
];

async function seedAlbums(): Promise<StoredAlbum[]> {
  return portfolioAlbums.map((album) => ({
    id: String(album.id),
    title: album.title,
    category: album.category,
    folderName: album.folderName ?? album.title.replace(/\s+/g, "_"),
    photos: album.photos.map((photo, index) => ({
      id: `${album.id}-${index}`,
      filename: photo.fileName ?? `photo-${index + 1}.jpg`,
      src: photo.src,
      createdAt: Date.now(),
    })),
  }));
}

async function ensureSeeded() {
  const seeded = await stateStore.getItem("seeded");
  if (seeded) return;

  await stateStore.setItem("news", defaultNews);
  await stateStore.setItem("about", defaultAbout);
  await stateStore.setItem("messages", []);
  await stateStore.setItem("albums", await seedAlbums());
  await stateStore.setItem("seeded", "true");
}

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const errorResponse = (message: string, status = 400) =>
  jsonResponse({ error: message }, status);

async function blobToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function normalizePath(url: string) {
  // Remove API base and query string
  const withoutBase = url.startsWith(API_BASE) ? url.slice(API_BASE.length) : url;
  return withoutBase.split("?")[0];
}

async function handleAlbums(path: string, method: string, init?: RequestInit) {
  if (method === "GET" && path === "/albums") {
    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];
    const payload = albums.map((album) => ({
      id: album.id,
      title: album.title,
      category: album.category,
      folderName: album.folderName,
      coverImage: album.photos[0]?.src ?? "",
      photoCount: album.photos.length,
      photos: album.photos.map((p) => p.filename),
      photoSources: Object.fromEntries(album.photos.map((p) => [p.filename, p.src])),
    }));
    return jsonResponse(payload);
  }

  if (method === "POST" && path === "/create-album") {
    if (!init?.body) return errorResponse("Missing body");
    const payload = JSON.parse(String(init.body)) as { category: string; title: string };
    const folderName = payload.title.replace(/\s+/g, "_");
    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];

    if (albums.some((a) => a.folderName === folderName && a.category === payload.category)) {
      return errorResponse("Album already exists", 400);
    }

    const newAlbum: StoredAlbum = {
      id: `${payload.category}-${folderName}`,
      title: payload.title,
      category: payload.category,
      folderName,
      photos: [],
    };
    await stateStore.setItem("albums", [...albums, newAlbum]);
    return jsonResponse({ success: true, folderName });
  }

  if (method === "POST" && path === "/upload") {
    if (!(init?.body instanceof FormData)) return errorResponse("FormData required");
    const form = init.body as FormData;
    const category = String(form.get("category") ?? "");
    const albumFolder = String(form.get("album") ?? "");
    const files = form.getAll("photos").filter((f) => f instanceof File) as File[];

    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];
    const target = albums.find((a) => a.category === category && a.folderName === albumFolder);
    if (!target) return errorResponse("Album not found", 404);

    const newPhotos: StoredPhoto[] = [];
    for (const file of files) {
      const src = await blobToDataUrl(file);
      newPhotos.push({
        id: `${target.id}-${Date.now()}-${Math.random()}`,
        filename: file.name || `photo-${Date.now()}.jpg`,
        src,
        createdAt: Date.now(),
      });
    }
    target.photos.push(...newPhotos);
    await stateStore.setItem("albums", albums);
    return jsonResponse({ success: true, files: newPhotos.map((p) => p.filename) });
  }

  if (method === "POST" && path === "/reorder-photos") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as {
      category: string;
      album: string;
      photos: string[];
    };
    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];
    const target = albums.find((a) => a.category === payload.category && a.folderName === payload.album);
    if (!target) return errorResponse("Album not found", 404);

    const photoMap = new Map(target.photos.map((p) => [p.filename, p]));
    const reordered = payload.photos.map((name) => photoMap.get(name)).filter(Boolean) as StoredPhoto[];
    target.photos = reordered;
    await stateStore.setItem("albums", albums);
    return jsonResponse({ success: true });
  }

  if (method === "DELETE" && path === "/delete-photo") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as {
      category: string;
      album: string;
      photo: string;
    };
    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];
    const target = albums.find((a) => a.category === payload.category && a.folderName === payload.album);
    if (!target) return errorResponse("Album not found", 404);

    target.photos = target.photos.filter((p) => p.filename !== payload.photo);
    await stateStore.setItem("albums", albums);
    return jsonResponse({ success: true });
  }

  if (method === "DELETE" && path === "/delete-album") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as { category: string; album: string };
    const albums: StoredAlbum[] = (await stateStore.getItem("albums")) || [];
    const filtered = albums.filter((a) => !(a.category === payload.category && a.folderName === payload.album));
    await stateStore.setItem("albums", filtered);
    return jsonResponse({ success: true });
  }

  return null;
}

async function handleNews(path: string, method: string, init?: RequestInit) {
  if (method === "GET" && path === "/news") {
    const news: StoredNews[] = (await stateStore.getItem("news")) || [];
    return jsonResponse(news);
  }

  if (method === "POST" && path === "/news") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as Omit<StoredNews, "id">;
    const news: StoredNews[] = (await stateStore.getItem("news")) || [];
    const newItem: StoredNews = {
      ...payload,
      id: Date.now().toString(),
    };
    news.unshift(newItem);
    await stateStore.setItem("news", news);
    return jsonResponse({ success: true, item: newItem });
  }

  const newsIdMatch = path.match(/^\/news\/(.+)$/);
  if (newsIdMatch) {
    const id = newsIdMatch[1];
    const news: StoredNews[] = (await stateStore.getItem("news")) || [];
    const idx = news.findIndex((n) => n.id === id);
    if (idx === -1) return errorResponse("News item not found", 404);

    if (method === "PUT") {
      const updates = JSON.parse(String(init?.body ?? "{}")) as Partial<StoredNews>;
      news[idx] = { ...news[idx], ...updates };
      await stateStore.setItem("news", news);
      return jsonResponse({ success: true, item: news[idx] });
    }

    if (method === "DELETE") {
      news.splice(idx, 1);
      await stateStore.setItem("news", news);
      return jsonResponse({ success: true });
    }
  }

  if (method === "POST" && path === "/upload-news") {
    if (!(init?.body instanceof FormData)) return errorResponse("FormData required");
    const form = init.body as FormData;
    const file = form.get("image");
    if (!(file instanceof File)) return errorResponse("No file uploaded");
    const src = await blobToDataUrl(file);
    return jsonResponse({ success: true, filename: src });
  }

  return null;
}

async function handleAbout(path: string, method: string, init?: RequestInit) {
  if (path === "/about" && method === "GET") {
    const about: StoredAbout = (await stateStore.getItem("about")) || defaultAbout;
    return jsonResponse(about);
  }

  if (path === "/about" && method === "PUT") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as Partial<StoredAbout>;
    const about: StoredAbout = (await stateStore.getItem("about")) || defaultAbout;
    const updated = { ...about, ...payload };
    await stateStore.setItem("about", updated);
    return jsonResponse({ success: true, data: updated });
  }

  if (path === "/upload-about-image" && method === "POST") {
    if (!(init?.body instanceof FormData)) return errorResponse("FormData required");
    const form = init.body as FormData;
    const file = form.get("image");
    if (!(file instanceof File)) return errorResponse("No file uploaded");
    const src = await blobToDataUrl(file);
    return jsonResponse({ success: true, filename: src });
  }

  return null;
}

async function handleMessages(path: string, method: string, init?: RequestInit) {
  if (path === "/contact" && method === "POST") {
    const payload = JSON.parse(String(init?.body ?? "{}")) as {
      name: string;
      email: string;
      subject?: string;
      message: string;
    };
    const messages: StoredMessage[] = (await stateStore.getItem("messages")) || [];
    const newMessage: StoredMessage = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      name: payload.name,
      email: payload.email,
      subject: payload.subject || "No Subject",
      message: payload.message,
      read: false,
    };
    messages.unshift(newMessage);
    await stateStore.setItem("messages", messages);
    return jsonResponse({ success: true, message: "Message sent successfully" });
  }

  if (path === "/messages" && method === "GET") {
    const messages: StoredMessage[] = (await stateStore.getItem("messages")) || [];
    return jsonResponse(messages);
  }

  const messageMatch = path.match(/^\/messages\/(.+)$/);
  if (messageMatch && method === "DELETE") {
    const id = messageMatch[1];
    const messages: StoredMessage[] = (await stateStore.getItem("messages")) || [];
    const filtered = messages.filter((m) => m.id !== id);
    await stateStore.setItem("messages", filtered);
    return jsonResponse({ success: true });
  }

  return null;
}

async function handleRequest(url: string, init?: RequestInit) {
  const method = (init?.method ?? "GET").toUpperCase();
  const path = normalizePath(url);

  const handlers = [handleAlbums, handleNews, handleAbout, handleMessages];
  for (const handler of handlers) {
    const res = await handler(path, method, init);
    if (res) return res;
  }

  return errorResponse("Not found", 404);
}

export async function setupLocalApiMock() {
  if (!USE_LOCAL) return;
  if (typeof window === "undefined") return;

  await ensureSeeded();

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.startsWith(API_BASE)) {
      try {
        return await handleRequest(url, init);
      } catch (err) {
        console.error("[LOCAL API] error", err);
        return errorResponse("Local API error", 500);
      }
    }
    return originalFetch(input, init);
  };

  console.info("[LOCAL API] Mock backend enabled (offline mode).");
}
