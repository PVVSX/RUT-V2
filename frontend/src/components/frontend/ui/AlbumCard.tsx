import { motion } from "framer-motion";
import { Album } from "@/data/portfolio";

interface AlbumCardProps {
    album: Album;
    onClick: (album: Album) => void;
    index: number;
}

export const AlbumCard = ({ album, onClick, index }: AlbumCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onClick(album)}
            className="group cursor-pointer"
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800 rounded-sm">
                <img
                    src={album.coverImage}
                    alt={album.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />

                {/* Hover Content */}
                <div className="absolute inset-x-0 bottom-0 p-6 translate-y-2 opacity-90 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <p className="text-xs font-medium tracking-wider text-white/80 uppercase mb-2">
                        {album.date} • {album.photos.length} Photos
                    </p>
                    <h3 className="text-xl md:text-2xl font-serif text-white">
                        {album.title}
                    </h3>
                    <p className="text-sm text-white/80 mt-1 line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                        {album.description}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};
