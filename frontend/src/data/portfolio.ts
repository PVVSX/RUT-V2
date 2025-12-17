
export interface Photo {
  id: string | number;
  src: string;
  fileName?: string;
  title: string;
  caption?: string;
  aspect: "tall" | "wide";
}

export interface Album {
  id: string | number;
  title: string;
  category: string;
  folderName?: string;
  coverImage: string;
  date: string;
  description: string;
  photos: Photo[];
}

// 1. Get all images from src/assets/portfolio using Vite's glob import
const imageModules = import.meta.glob('@/assets/portfolio/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default'
});

// 2. Parse paths to build the album structure
// Path format: /src/assets/portfolio/:category/:albumName/:fileName
const albumsMap: Record<string, Album> = {};

Object.entries(imageModules).forEach(([path, src]) => {
  const parts = path.split('/');
  // Expected parts length depends on root. 
  // path is like "/src/assets/portfolio/portraits/Faces_of_the_North/photo-1.jpg"
  // or relative if configured differently, but we used alias @ which might resolve fully or relative.
  // Let's rely on finding "portfolio" index and going from there.

  const portfolioIndex = parts.indexOf('portfolio');
  if (portfolioIndex === -1 || parts.length < portfolioIndex + 4) return;

  const category = parts[portfolioIndex + 1];
  const albumFolder = parts[portfolioIndex + 2];
  const fileName = parts[portfolioIndex + 3];

  const albumId = `${category}-${albumFolder}`;

  // Create album if not exists
  if (!albumsMap[albumId]) {
    albumsMap[albumId] = {
      id: albumId,
      title: albumFolder.replace(/_/g, ' '), // "Faces_of_the_North" -> "Faces of the North"
      category: category,
      folderName: albumFolder,
      coverImage: src as string, // Default cover to first image found
      date: "2024", // Default year
      description: `Collection: ${albumFolder.replace(/_/g, ' ')}`,
      photos: []
    };
  }

  // Add photo
  const photo: Photo = {
    id: `${albumId}-${fileName}`,
    src: src as string,
    fileName,
    title: "", // Empty title to hide filename
    aspect: "wide" // Default aspect
  };

  // Logic to try to parse aspect from filename if possible? 
  // For now let's randomise or alternate based on index later if needed.
  // But strictly, we'll default to wide.

  albumsMap[albumId].photos.push(photo);
});

// Convert map to array
export const portfolioAlbums: Album[] = Object.values(albumsMap);

// Refine data:
// 1. Ensure cover image is the one named "cover" if it exists, otherwise simplify.
// 2. Sort photos by name properly?
portfolioAlbums.forEach(album => {
  // Sort photos to keep order consistent
  album.photos.sort((a, b) => a.id.toString().localeCompare(b.id.toString()));

  // Check if there is a cover photo in the list
  const explicitCover = album.photos.find(p => p.src.toLowerCase().includes('cover'));
  if (explicitCover) {
    album.coverImage = explicitCover.src;
  }

  // Random aspect ratio for visual variety since we don't have metadata
  album.photos.forEach((p, i) => {
    p.aspect = i % 3 === 0 ? "tall" : "wide";
  });
});
