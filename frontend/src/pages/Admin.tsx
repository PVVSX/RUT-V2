
import { useState, useEffect } from "react";
import { Layout } from "@/components/frontend/layout/Layout";
import { Plus, Upload, Loader2, RefreshCw, Lock, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { motion, Reorder } from "framer-motion";

interface AdminAlbum {
    id: string;
    title: string;
    category: string;
    folderName: string;
    photoCount: number;
    coverImage?: string;
    photos: string[];
    photoSources?: Record<string, string>;
}

// Allow backend URL to be configured via env; default to local dev server.
// API/Asset base: prefer env, fallback to local backend
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
const ASSET_BASE = (import.meta.env.VITE_ASSET_URL ?? API_URL).replace(/\/api$/, "");

const resolveMedia = (path?: string, opts?: { category?: string; folderName?: string; map?: Record<string, string> }) => {
    if (!path) return "";
    if (opts?.map && opts.map[path]) return opts.map[path];
    if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("blob:")) return path;
    if (path.startsWith("/")) return path;
    if (opts?.category && opts.folderName) return `${ASSET_BASE}/assets/${opts.category}/${opts.folderName}/${path}`;
    if (opts?.category) return `${ASSET_BASE}/assets/${opts.category}/${path}`;
    return `${ASSET_BASE}/assets/${path}`;
};

const AdminDashboard = () => {
    // Auth State
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    // Data State
    const [albums, setAlbums] = useState<AdminAlbum[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedAlbum, setSelectedAlbum] = useState<AdminAlbum | null>(null);

    // Tab State
    const [activeTab, setActiveTab] = useState<"works" | "about" | "news" | "messages">("works");
    const [messages, setMessages] = useState<any[]>([]);
    const [newsItems, setNewsItems] = useState<any[]>([]);

    // About State
    const [aboutData, setAboutData] = useState({
        name: "",
        title: "",
        profileImage: "",
        artistStatement: "",
        biography: "",
        exhibitions: [] as string[]
    });
    const [newExhibition, setNewExhibition] = useState("");
    const [aboutImageFile, setAboutImageFile] = useState<File | null>(null);

    // Works Category Filter
    const [selectedCategory, setSelectedCategory] = useState<string>("all");

    // News Form State
    const [showNewsModal, setShowNewsModal] = useState(false);
    const [editingNews, setEditingNews] = useState<any | null>(null);
    const [newsFormData, setNewsFormData] = useState({
        title: "",
        date: "",
        excerpt: "",
        details: "", // newline separated for array
        image: null as File | null
    });

    // Album Form State
    const [newAlbumName, setNewAlbumName] = useState("");
    const [newAlbumCategory, setNewAlbumCategory] = useState("portraits");

    const [files, setFiles] = useState<FileList | null>(null);

    const handleDeleteAlbum = async (album: AdminAlbum) => {
        if (!confirm(`Delete album "${album.title}"? This removes all photos in it.`)) return;
        try {
            const res = await fetch(`${API_URL}/delete-album`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ category: album.category, album: album.folderName }),
            });
            if (!res.ok) throw new Error("Failed");
            toast({ title: "Deleted", description: "Album removed." });
            if (selectedAlbum?.id === album.id) setSelectedAlbum(null);
            fetchAlbums();
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not delete album. Please update backend or enable offline mode.",
                variant: "destructive",
            });
        }
    };

    // Check if previously logged in (optional, simple session persistence)
    useEffect(() => {
        const auth = localStorage.getItem("admin_auth");
        if (auth === "true") setIsAuthenticated(true);
    }, []);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username === "Rut503" && password === "472547") {
            setIsAuthenticated(true);
            localStorage.setItem("admin_auth", "true");
            toast({ title: "Welcome back", description: "Login successful" });
        } else {
            toast({ title: "Access Denied", description: "Invalid credentials", variant: "destructive" });
        }
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem("admin_auth");
        setUsername("");
        setPassword("");
    };

    const fetchAlbums = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/albums`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setAlbums(data.map((album: AdminAlbum) => ({
                ...album,
                photoSources: album.photoSources ?? {}
            })));
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not load albums. Is the backend running?",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/messages`);
            if (!res.ok) throw new Error("Failed to fetch messages");
            const data = await res.json();
            setMessages(data);
        } catch (error) {
            toast({ title: "Error", description: "Could not load messages" });
        } finally {
            setLoading(false);
        }
    };

    const fetchNews = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/news`);
            if (!res.ok) throw new Error("Failed to fetch news");
            const data = await res.json();
            setNewsItems(data);
        } catch (error) {
            toast({ title: "Error", description: "Could not load news" });
        } finally {
            setLoading(false);
        }
    };

    const fetchAbout = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/about`);
            if (!res.ok) throw new Error("Failed to fetch about");
            const data = await res.json();
            setAboutData(data);
        } catch (error) {
            toast({ title: "Error", description: "Could not load about data" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            if (activeTab === "works") fetchAlbums();
            if (activeTab === "messages") fetchMessages();
            if (activeTab === "news") fetchNews();
            if (activeTab === "about") fetchAbout();
        }
    }, [isAuthenticated, activeTab]);

    const handleCreateAlbum = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAlbumName) return;

        try {
            const res = await fetch(`${API_URL}/create-album`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ category: newAlbumCategory, title: newAlbumName }),
            });
            const data = await res.json();

            if (res.ok) {
                toast({ title: "Success", description: "Album created!" });
                setNewAlbumName("");
                fetchAlbums();
            } else {
                throw new Error(data.error);
            }
        } catch (error: any) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAlbum || !files) return;

        const formData = new FormData();
        formData.append("category", selectedAlbum.category);
        formData.append("album", selectedAlbum.folderName);

        for (let i = 0; i < files.length; i++) {
            formData.append("photos", files[i]);
        }

        try {
            setUploading(true);
            const res = await fetch(`${API_URL}/upload`, {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                toast({ title: "Success", description: `${files.length} photos uploaded!` });
                setFiles(null);
                fetchAlbums(); // Refresh counts
            } else {
                throw new Error("Upload failed");
            }
        } catch (error) {
            toast({ title: "Error", description: "Upload failed", variant: "destructive" });
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteMessage = async (id: string) => {
        if (!confirm("Delete this message?")) return;
        try {
            const res = await fetch(`${API_URL}/messages/${id}`, { method: "DELETE" });
            if (res.ok) {
                toast({ title: "Deleted", description: "Message removed" });
                setMessages(messages.filter(m => m.id !== id));
            } else {
                throw new Error("Failed to delete");
            }
        } catch (error) {
            toast({ title: "Error", description: "Could not delete message" });
        }
    };

    // News Actions
    const handleSaveNews = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);

        try {
            let imageName = editingNews?.image || "";

            // Upload Image if selected
            if (newsFormData.image) {
                const formData = new FormData();
                formData.append("image", newsFormData.image);
                const uploadRes = await fetch(`${API_URL}/upload-news`, {
                    method: "POST",
                    body: formData
                });
                if (!uploadRes.ok) throw new Error("Image upload failed");
                const uploadData = await uploadRes.json();
                imageName = uploadData.filename;
            }

            const payload = {
                title: newsFormData.title,
                date: newsFormData.date,
                excerpt: newsFormData.excerpt,
                image: imageName,
                details: newsFormData.details ? newsFormData.details.split("\n").filter(line => line.trim() !== "") : []
            };

            const url = editingNews ? `${API_URL}/news/${editingNews.id}` : `${API_URL}/news`;
            const method = editingNews ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                toast({ title: "Success", description: `News item ${editingNews ? "updated" : "created"}` });
                setShowNewsModal(false);
                setEditingNews(null);
                setNewsFormData({ title: "", date: "", excerpt: "", details: "", image: null });
                fetchNews();
            } else {
                throw new Error("Failed to save news");
            }

        } catch (error) {
            toast({ title: "Error", description: "Could not save news item", variant: "destructive" });
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteNews = async (id: string) => {
        if (!confirm("Delete this news item?")) return;
        try {
            const res = await fetch(`${API_URL}/news/${id}`, { method: "DELETE" });
            if (res.ok) {
                toast({ title: "Deleted", description: "News item removed" });
                setNewsItems(newsItems.filter(n => n.id !== id));
            } else {
                throw new Error("Failed to delete");
            }
        } catch (error) {
            toast({ title: "Error", description: "Could not delete news item" });
        }
    };

    const openNewsModal = (item?: any) => {
        if (item) {
            setEditingNews(item);
            setNewsFormData({
                title: item.title,
                date: item.date,
                excerpt: item.excerpt,
                details: item.details ? item.details.join("\n") : "",
                image: null
            });
        } else {
            setEditingNews(null);
            setNewsFormData({ title: "", date: "", excerpt: "", details: "", image: null });
        }
        setShowNewsModal(true);
    };


    // Render Login Screen if not authenticated
    if (!isAuthenticated) {
        return (
            <Layout>
                <div className="min-h-[60vh] flex items-center justify-center container mx-auto px-6">
                    <div className="w-full max-w-md p-8 border rounded-xl shadow-lg bg-card">
                        <div className="flex flex-col items-center mb-6">
                            <div className="p-3 bg-muted rounded-full mb-4">
                                <Lock size={24} />
                            </div>
                            <h1 className="text-2xl font-serif">Admin Access</h1>
                            <p className="text-sm text-muted-foreground">Please enter your credentials</p>
                        </div>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium">Username</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded mt-1 bg-background"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Password</label>
                                <input
                                    type="password"
                                    className="w-full p-2 border rounded mt-1 bg-background"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <button type="submit" className="w-full bg-foreground text-background py-2 rounded font-medium hover:opacity-90">
                                Login
                            </button>
                        </form>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="pt-28 pb-20 container mx-auto px-6">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-3xl font-serif">Admin Dashboard</h1>
                    <div className="flex gap-2">
                        <button onClick={handleLogout} className="px-4 py-2 text-sm border rounded hover:bg-muted transition-colors">
                            Logout
                        </button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-4 mb-8 border-b overflow-x-auto">
                    <button
                        onClick={() => setActiveTab("works")}
                        className={`pb-2 px-1 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === "works" ? "border-b-2 border-foreground" : "text-muted-foreground"}`}
                    >
                        Works
                    </button>
                    <button
                        onClick={() => setActiveTab("about")}
                        className={`pb-2 px-1 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === "about" ? "border-b-2 border-foreground" : "text-muted-foreground"}`}
                    >
                        About
                    </button>
                    <button
                        onClick={() => setActiveTab("news")}
                        className={`pb-2 px-1 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === "news" ? "border-b-2 border-foreground" : "text-muted-foreground"}`}
                    >
                        News
                    </button>
                    <button
                        onClick={() => setActiveTab("messages")}
                        className={`pb-2 px-1 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === "messages" ? "border-b-2 border-foreground" : "text-muted-foreground"}`}
                    >
                        Messages
                    </button>
                </div>

                {/* TAB CONTENT */}

                {/* WORKS TAB */}
                {activeTab === "works" && (
                    <>
                        {/* Create Album Section */}
                        <div className="bg-muted/30 p-6 rounded-lg mb-12 border border-border">
                            <h2 className="text-xl font-medium mb-4 flex items-center gap-2">
                                <Plus size={20} /> Create New Album
                            </h2>
                            <form onSubmit={handleCreateAlbum} className="flex gap-4 items-end flex-wrap">
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">Category</label>
                                    <select
                                        value={newAlbumCategory}
                                        onChange={(e) => setNewAlbumCategory(e.target.value)}
                                        className="p-2 rounded border bg-background min-w-[150px]"
                                    >
                                        <option value="portraits">Portraits</option>
                                        <option value="landscapes">Landscapes</option>
                                        <option value="street">Street</option>
                                        <option value="documentary">Documentary</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-2 flex-grow">
                                    <label className="text-sm font-medium">Album Title</label>
                                    <input
                                        type="text"
                                        value={newAlbumName}
                                        onChange={(e) => setNewAlbumName(e.target.value)}
                                        placeholder="e.g. Summer Vibes"
                                        className="p-2 rounded border bg-background w-full"
                                    />
                                </div>
                                <button type="submit" className="bg-foreground text-background px-6 py-2 rounded hover:opacity-90 transition-opacity">
                                    Create
                                </button>
                            </form>
                        </div>

                        {/* Category Filter */}
                        <div className="flex flex-wrap gap-2 mb-6">
                            {["all", "portraits", "landscapes", "street", "documentary"].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-4 py-2 text-sm rounded-full border transition-colors ${selectedCategory === cat ? "bg-foreground text-background" : "hover:bg-muted"}`}
                                >
                                    {cat === "all" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </button>
                            ))}
                        </div>

                        {/* Album List by Category */}
                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
                        ) : (
                            <div className="space-y-8">
                                {["portraits", "landscapes", "street", "documentary"]
                                    .filter(cat => selectedCategory === "all" || selectedCategory === cat)
                                    .map(category => {
                                        const categoryAlbums = albums.filter(a => a.category === category);
                                        if (categoryAlbums.length === 0) return null;
                                        return (
                                            <div key={category}>
                                                <h3 className="text-lg font-medium uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                                                    📁 {category}
                                                    <span className="text-xs bg-muted px-2 py-0.5 rounded">{categoryAlbums.length} albums</span>
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {categoryAlbums.map((album) => (
                                                    <motion.div
                                                        key={album.id}
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        className={`border rounded-lg overflow-hidden bg-card cursor-pointer transition-all relative ${selectedAlbum?.id === album.id ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                                                        onClick={() => setSelectedAlbum(album)}
                                                    >
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteAlbum(album); }}
                                                            className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded-full hover:bg-black/90"
                                                            title="Delete album"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                        <div className="h-32 bg-gray-200 relative">
                                                            {album.coverImage || album.photos?.length > 0 ? (
                                                                <img src={resolveMedia(album.coverImage || album.photos[0], { category: album.category, folderName: album.folderName, map: album.photoSources })} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No Images</div>
                                                                )}
                                                                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                                                                    {album.photoCount} photos
                                                                </div>
                                                            </div>
                                                            <div className="p-3">
                                                                <h4 className="font-serif">{album.title}</h4>
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </>
                )}

                {/* ABOUT TAB */}
                {activeTab === "about" && (
                    <div className="max-w-2xl">
                        <h2 className="text-xl font-medium mb-6">Edit About Page</h2>
                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
                        ) : (
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                setUploading(true);
                                try {
                                    // Upload image if selected
                                    if (aboutImageFile) {
                                        const formData = new FormData();
                                        formData.append("image", aboutImageFile);
                                        const uploadRes = await fetch(`${API_URL}/upload-about-image`, {
                                            method: "POST",
                                            body: formData
                                        });
                                        if (uploadRes.ok) {
                                            const data = await uploadRes.json();
                                            setAboutData(prev => ({ ...prev, profileImage: data.filename }));
                                        }
                                    }
                                    // Save about data
                                    const res = await fetch(`${API_URL}/about`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify(aboutData)
                                    });
                                    if (res.ok) {
                                        toast({ title: "Success", description: "About page updated!" });
                                        setAboutImageFile(null);
                                    } else {
                                        throw new Error("Failed to save");
                                    }
                                } catch (error) {
                                    toast({ title: "Error", description: "Could not save about data", variant: "destructive" });
                                } finally {
                                    setUploading(false);
                                }
                            }} className="space-y-6">
                                {/* Profile Image */}
                                <div>
                                    <label className="block text-sm font-medium mb-2">Profile Image</label>
                                    <div className="flex items-center gap-4">
                                        {aboutData.profileImage && (
                                            <div className="w-24 h-24 rounded-full overflow-hidden bg-muted">
                                                <img
                                                    src={resolveMedia(aboutData.profileImage, { category: "about" })}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => e.currentTarget.src = ""}
                                                />
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setAboutImageFile(e.target.files ? e.target.files[0] : null)}
                                            className="text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Name</label>
                                    <input
                                        type="text"
                                        value={aboutData.name}
                                        onChange={(e) => setAboutData(prev => ({ ...prev, name: e.target.value }))}
                                        className="w-full p-2 border rounded bg-background"
                                    />
                                </div>

                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Title / Position</label>
                                    <input
                                        type="text"
                                        value={aboutData.title}
                                        onChange={(e) => setAboutData(prev => ({ ...prev, title: e.target.value }))}
                                        className="w-full p-2 border rounded bg-background"
                                    />
                                </div>

                                {/* Artist Statement */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Artist Statement</label>
                                    <textarea
                                        value={aboutData.artistStatement}
                                        onChange={(e) => setAboutData(prev => ({ ...prev, artistStatement: e.target.value }))}
                                        className="w-full p-2 border rounded bg-background h-32"
                                    />
                                </div>

                                {/* Biography */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Biography</label>
                                    <textarea
                                        value={aboutData.biography}
                                        onChange={(e) => setAboutData(prev => ({ ...prev, biography: e.target.value }))}
                                        className="w-full p-2 border rounded bg-background h-24"
                                    />
                                </div>

                                {/* Exhibitions */}
                                <div>
                                    <label className="block text-sm font-medium mb-2">Exhibitions</label>
                                    <div className="space-y-2 mb-3">
                                        {aboutData.exhibitions.map((ex, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={ex}
                                                    onChange={(e) => {
                                                        const updated = [...aboutData.exhibitions];
                                                        updated[i] = e.target.value;
                                                        setAboutData(prev => ({ ...prev, exhibitions: updated }));
                                                    }}
                                                    className="flex-1 p-2 border rounded bg-background text-sm"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setAboutData(prev => ({
                                                            ...prev,
                                                            exhibitions: prev.exhibitions.filter((_, idx) => idx !== i)
                                                        }));
                                                    }}
                                                    className="text-red-500 hover:text-red-700 p-1"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newExhibition}
                                            onChange={(e) => setNewExhibition(e.target.value)}
                                            placeholder="Add new exhibition..."
                                            className="flex-1 p-2 border rounded bg-background text-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (newExhibition.trim()) {
                                                    setAboutData(prev => ({
                                                        ...prev,
                                                        exhibitions: [...prev.exhibitions, newExhibition.trim()]
                                                    }));
                                                    setNewExhibition("");
                                                }
                                            }}
                                            className="px-4 py-2 bg-muted rounded text-sm hover:bg-muted/80"
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>

                                {/* Save Button */}
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 flex justify-center"
                                >
                                    {uploading ? <Loader2 className="animate-spin" /> : "Save Changes"}
                                </button>
                            </form>
                        )}
                    </div>
                )}

                {/* MESSAGES TAB */}
                {activeTab === "messages" && (
                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
                        ) : messages.length === 0 ? (
                            <p className="text-muted-foreground text-center py-10">No messages yet.</p>
                        ) : (
                            messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="border rounded-lg p-6 bg-card hover:shadow-sm transition-shadow"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-semibold text-lg">{msg.subject}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                From: <span className="font-medium text-foreground">{msg.name}</span> ({msg.email})
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {new Date(msg.date).toLocaleString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteMessage(msg.id)}
                                            className="text-red-500 hover:text-red-700 p-2"
                                            title="Delete Message"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <div className="bg-muted/30 p-4 rounded text-sm whitespace-pre-wrap">
                                        {msg.message}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                )}

                {/* NEWS TAB */}
                {activeTab === "news" && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-medium">News & Events</h2>
                            <button
                                onClick={() => openNewsModal()}
                                className="bg-foreground text-background px-4 py-2 rounded text-sm font-medium hover:opacity-90 flex items-center gap-2"
                            >
                                <Plus size={16} /> Add New
                            </button>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
                        ) : newsItems.length === 0 ? (
                            <p className="text-muted-foreground text-center py-10">No news items found.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {newsItems.map((item) => (
                                    <div key={item.id} className="border rounded-lg overflow-hidden bg-card flex flex-col">
                                        <div className="h-48 bg-muted relative">
                                            {item.image && (
                                                <img
                                                    src={resolveMedia(item.image, { category: "news" })}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => (e.currentTarget.src = "")}
                                                />
                                            )}
                                        </div>
                                        <div className="p-4 flex-grow flex flex-col">
                                            <div className="text-xs text-muted-foreground mb-1">{item.date}</div>
                                            <h3 className="font-serif text-lg mb-2">{item.title}</h3>
                                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-grow">
                                                {item.excerpt}
                                            </p>
                                            <div className="flex gap-2 justify-end pt-4 border-t">
                                                <button
                                                    onClick={() => openNewsModal(item)}
                                                    className="text-sm px-3 py-1 border rounded hover:bg-muted"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteNews(item.id)}
                                                    className="text-sm px-3 py-1 bg-red-50 text-red-600 border border-red-100 rounded hover:bg-red-100"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Upload / Reorder Modal (Album) */}
                {selectedAlbum && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-background w-full max-w-lg rounded-xl shadow-2xl p-6 relative">
                            <button
                                onClick={() => setSelectedAlbum(null)}
                                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                            >
                                ✕
                            </button>
                            <h2 className="text-2xl font-serif mb-2">Manage: {selectedAlbum.title}</h2>
                            <p className="text-sm text-muted-foreground mb-6">Drag to reorder. Click trash to delete.</p>

                            <Reorder.Group
                                axis="y"
                                values={selectedAlbum.photos}
                                onReorder={(newOrder) => {
                                    // Optimistic UI Update
                                    setSelectedAlbum({ ...selectedAlbum, photos: newOrder });

                                    // Send to Backend
                                    fetch(`${API_URL}/reorder-photos`, {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                            category: selectedAlbum.category,
                                            album: selectedAlbum.folderName,
                                            photos: newOrder
                                        })
                                    }).catch(err => {
                                        toast({ title: "Error", description: "Failed to save order", variant: "destructive" });
                                    });
                                }}
                                className="mb-6 grid grid-cols-3 sm:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto p-1"
                            >
                                {selectedAlbum.photos.map((photo) => (
                                    <Reorder.Item
                                        key={photo}
                                        value={photo}
                                        className="relative group aspect-square rounded overflow-hidden cursor-move touch-none"
                                        whileDrag={{ scale: 1.1, zIndex: 10, boxShadow: "0px 10px 20px rgba(0,0,0,0.3)" }}
                                    >
                                        <img
                                            src={resolveMedia(photo, { category: selectedAlbum.category, folderName: selectedAlbum.folderName, map: selectedAlbum.photoSources })}
                                            className="w-full h-full object-cover pointer-events-none" // prevent img drag
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                // Prevent drag event propagation to allow clicking
                                                onPointerDown={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => e.stopPropagation()}
                                                onClick={async (e) => {
                                                    e.stopPropagation();
                                                    // if (!confirm("Delete this photo?")) return; // BYPASS CONFIRM FOR DEBUGGING
                                                    if (!confirm("Delete this photo?")) return;
                                                    console.log("Attempting delete:", { category: selectedAlbum.category, album: selectedAlbum.folderName, photo });
                                                    try {
                                                        const res = await fetch(`${API_URL}/delete-photo`, {
                                                            method: "DELETE",
                                                            headers: { "Content-Type": "application/json" },
                                                            body: JSON.stringify({
                                                                category: selectedAlbum.category,
                                                                album: selectedAlbum.folderName,
                                                                photo
                                                            }),
                                                        });
                                                        if (res.ok) {
                                                            toast({ title: "Deleted", description: "Photo removed." });
                                                            const updatedPhotos = selectedAlbum.photos.filter(p => p !== photo);
                                                            setSelectedAlbum({ ...selectedAlbum, photos: updatedPhotos, photoCount: updatedPhotos.length });
                                                            fetchAlbums();
                                                        } else {
                                                            throw new Error("Failed to delete");
                                                        }
                                                    } catch (err) {
                                                        toast({ title: "Error", description: "Could not delete photo", variant: "destructive" });
                                                    }
                                                }}
                                                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg cursor-pointer transform transition-transform hover:scale-110 z-20"
                                                title="Delete Photo"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </Reorder.Item>
                                ))}
                            </Reorder.Group>

                            <form onSubmit={handleUpload} className="space-y-4 border-t pt-4">
                                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:bg-muted/50 transition-colors">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={(e) => setFiles(e.target.files)}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                        <Upload className="h-8 w-8 text-muted-foreground" />
                                        <span className="text-sm font-medium">Click to select photos</span>
                                    </label>
                                    {files && (
                                        <div className="mt-4 text-sm text-green-600 font-medium">
                                            {files.length} files selected
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={uploading || !files}
                                    className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center gap-2"
                                >
                                    {uploading && <Loader2 className="animate-spin" />}
                                    {uploading ? "Uploading..." : "Upload Photos"}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* News Modal */}
                {showNewsModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-background w-full max-w-lg rounded-xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                            <button
                                onClick={() => setShowNewsModal(false)}
                                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                            >
                                ✕
                            </button>
                            <h2 className="text-2xl font-serif mb-6">{editingNews ? "Edit News Item" : "Add News Item"}</h2>

                            <form onSubmit={handleSaveNews} className="space-y-4">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full p-2 border rounded bg-background"
                                        value={newsFormData.title}
                                        onChange={(e) => setNewsFormData({ ...newsFormData, title: e.target.value })}
                                    />
                                </div>

                                {/* Date */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Date</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Aug 29, 2025"
                                        className="w-full p-2 border rounded bg-background"
                                        value={newsFormData.date}
                                        onChange={(e) => setNewsFormData({ ...newsFormData, date: e.target.value })}
                                    />
                                </div>

                                {/* Excerpt (Description) */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description (Excerpt)</label>
                                    <textarea
                                        className="w-full p-2 border rounded bg-background h-24"
                                        value={newsFormData.excerpt}
                                        onChange={(e) => setNewsFormData({ ...newsFormData, excerpt: e.target.value })}
                                    />
                                </div>

                                {/* Details (Bulleted list) */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Additional Details (One per line)</label>
                                    <textarea
                                        className="w-full p-2 border rounded bg-background h-24"
                                        value={newsFormData.details}
                                        onChange={(e) => setNewsFormData({ ...newsFormData, details: e.target.value })}
                                        placeholder="Session 1: June 15...&#10;Session 2: June 22..."
                                    />
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setNewsFormData({ ...newsFormData, image: e.target.files ? e.target.files[0] : null })}
                                        className="w-full text-sm"
                                    />
                                    {editingNews?.image && !newsFormData.image && (
                                        <p className="text-xs text-muted-foreground mt-1">Current image: {editingNews.image}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 mt-4 flex justify-center"
                                >
                                    {uploading ? <Loader2 className="animate-spin" /> : "Save News Item"}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
};

export default AdminDashboard;
