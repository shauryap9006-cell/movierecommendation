import pandas as pd
import json
import os

def explore_dataset(file_path):
    print(f"--- Exploring Dataset: {file_path} ---")
    
    # 1. Load the CSV
    df = pd.read_csv(file_path)
    
    # 2. Print the first 5 rows
    print("\nFirst 5 rows:")
    print(df.head())
    
    # 3. Show all column names and data types
    print("\nColumn Names and Data Types:")
    print(df.dtypes)
    
    # 4. Check for missing values
    print("\nMissing values per column:")
    print(df.isnull().sum())
    
    # 5. Extract and print unique genres
    # Note: In TMDB, 'genres' is a list of dictionaries as a string
    print("\nExtracting unique genres...")
    all_genres = set()
    
    def extract_genres(genre_str):
        try:
            genres = json.loads(genre_str)
            return [g['name'] for g in genres]
        except:
            return []

    df['genre_list'] = df['genres'].apply(extract_genres)
    for g_list in df['genre_list']:
        all_genres.update(g_list)
        
    print(f"Unique Genres found: {sorted(list(all_genres))}")
    
    # 6. Show the distribution of ratings (vote_average)
    print("\nDistribution of Ratings (vote_average):")
    print(df['vote_average'].describe())
    
    return df

if __name__ == "__main__":
    dataset_path = os.path.join("ml", "data", "imdb_dataset.csv")
    if os.path.exists(dataset_path):
        explore_dataset(dataset_path)
    else:
        print(f"Error: Dataset not found at {dataset_path}")
