#!/bin/bash

# Base directory - UPDATED for frontend/backend structure
BASE_DIR="../frontend/src/assets/portfolio"

# Categories
CATEGORIES=("portraits" "landscapes" "street" "documentary")

# Create base directories
for cat in "${CATEGORIES[@]}"; do
    mkdir -p "$BASE_DIR/$cat"
done

# Function to create an album and copy a random image to it
create_album() {
    local category=$1
    local album_name=$2
    local count=$3
    
    local album_dir="$BASE_DIR/$category/$album_name"
    mkdir -p "$album_dir"
    
    echo "Created album: $album_dir"
    
    for i in $(seq 1 $count); do
        local width=$((800 + RANDOM % 200))
        local height=$((800 + RANDOM % 400))
        
        # Check if file exists to avoid redownloading excessively during tests
        if [ ! -f "$album_dir/photo-$i.jpg" ]; then
             curl -s -L "https://picsum.photos/$width/$height" -o "$album_dir/photo-$i.jpg"
        fi
    done
}

# Create sample albums
create_album "portraits" "Faces_of_the_North" 4
create_album "portraits" "Studio_Sessions" 3
create_album "portraits" "Urban_Portraits" 5
create_album "portraits" "Elderly" 2
create_album "portraits" "Children" 3
create_album "portraits" "Fashion" 4

create_album "landscapes" "Alpine_Dreams" 4
create_album "landscapes" "Desert" 3

create_album "street" "Tokyo_Nights" 5

create_album "documentary" "Daily_Life" 6

echo "Asset population complete."
