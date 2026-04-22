import pandas as pd
import json
import os

# Mood to Genre mapping from PRD
MOOD_MAPPING = {
    'Happy/Excited': ['Comedy', 'Animation', 'Family'],
    'Sad/Melancholy': ['Drama', 'Romance'],
    'Angry/Frustrated': ['Action', 'Crime'],
    'Romantic/Lovey': ['Romance', 'Drama'],
    'Scared/Thriller-seeking': ['Horror', 'Thriller', 'Mystery'],
    'Bored/Need Adventure': ['Adventure', 'Science Fiction', 'Fantasy'],
    'Relaxed/Chill': ['Documentary', 'History', 'Music'],
    'Motivated/Inspired': ['History', 'War', 'Western']
}

# Optional: Keyword based mapping for more accuracy (e.g. "Inspired", "Sport")
MOOD_KEYWORDS = {
    'Motivated/Inspired': ['inspire', 'victory', 'hero', 'sport', 'biography', 'success'],
    'Happy/Excited': ['fun', 'laugh', 'party', 'funny', 'joy'],
    'Sad/Melancholy': ['cry', 'death', 'loss', 'sad', 'heartbreak'],
}

def assign_moods(file_path, output_path):
    print(f"--- Assigning Moods: {file_path} ---")
    df = pd.read_csv(file_path)
    
    def extract_genres(genre_str):
        try:
            return [g['name'] for g in json.loads(genre_str)]
        except:
            return []

    df['genre_list'] = df['genres'].apply(extract_genres)
    
    def get_moods(row):
        movie_genres = row['genre_list']
        movie_overview = str(row['overview']).lower()
        assigned_moods = []
        
        # Mapping based on genres
        for mood, genres in MOOD_MAPPING.items():
            if any(genre in movie_genres for genre in genres):
                assigned_moods.append(mood)
        
        # Mapping based on keywords in overview
        for mood, keywords in MOOD_KEYWORDS.items():
            if any(kw in movie_overview for kw in keywords):
                if mood not in assigned_moods:
                    assigned_moods.append(mood)
        
        return ",".join(assigned_moods) if assigned_moods else "Unknown"

    df['moods'] = df.apply(get_moods, axis=1)
    
    # Filter out movies with no mood if necessary, but here we can keep them as 'Unknown'
    # or assign a default mood. For training, we need labeled data.
    labeled_df = df[df['moods'] != "Unknown"].copy()
    
    # Explode the moods column so each row has one mood (multi-label to multi-row for classification)
    labeled_df['mood_list'] = labeled_df['moods'].str.split(',')
    exploded_df = labeled_df.explode('mood_list')
    exploded_df = exploded_df.rename(columns={'mood_list': 'target_mood'})
    
    print(f"\nOriginal movies: {len(df)}")
    print(f"Labeled movies (at least one mood): {len(labeled_df)}")
    print(f"Exploded rows (one per mood): {len(exploded_df)}")
    
    print("\nMood distribution:")
    print(exploded_df['target_mood'].value_counts())
    
    exploded_df.to_csv(output_path, index=False)
    print(f"\nSaved labeled dataset to {output_path}")

if __name__ == "__main__":
    input_path = os.path.join("ml", "data", "imdb_dataset.csv")
    output_path = os.path.join("ml", "data", "imdb_with_moods.csv")
    
    if os.path.exists(input_path):
        assign_moods(input_path, output_path)
    else:
        print(f"Error: Input file {input_path} not found.")
