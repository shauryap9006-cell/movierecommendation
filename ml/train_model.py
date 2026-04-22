import pandas as pd
import numpy as np
import pickle
import os
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, f1_score

def train_mood_model(data_path, models_dir):
    print(f"--- Training Mood Model: {data_path} ---")
    
    # 1. Load data
    df = pd.read_csv(data_path)
    
    # 2. Preprocess text
    # Combine Overview and Genres (already extracted in previous step as genre_list string)
    # Actually genre_list in the CSV saved might be string representation of list
    def combine_text(row):
        overview = str(row['overview']) if pd.notnull(row['overview']) else ""
        genres = str(row['genre_list']) if pd.notnull(row['genre_list']) else ""
        return f"{genres} {overview}"

    df['combined_text'] = df.apply(combine_text, axis=1)
    
    X = df['combined_text']
    y = df['target_mood']
    
    # 3. Encode labels
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    
    # 4. TF-IDF Vectorization
    vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
    X_tfidf = vectorizer.fit_transform(X)
    
    # 5. Split data
    X_train, X_test, y_train, y_test = train_test_split(X_tfidf, y_encoded, test_size=0.2, random_state=42)
    
    # 6. Train Random Forest
    print("Training Random Forest classifier...")
    # Using smaller estimators for speed in local training environment
    model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    
    # 7. Evaluate
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average='weighted')
    
    print("\nTraining Results Summary:")
    print(f"Accuracy: {acc:.4f}")
    print(f"F1 Score (weighted): {f1:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))
    
    # 8. Save artifacts
    if not os.path.exists(models_dir):
        os.makedirs(models_dir)
        
    pickle.dump(model, open(os.path.join(models_dir, 'model.pkl'), 'wb'))
    pickle.dump(vectorizer, open(os.path.join(models_dir, 'vectorizer.pkl'), 'wb'))
    pickle.dump(le, open(os.path.join(models_dir, 'label_encoder.pkl'), 'wb'))
    
    print(f"\nModel artifacts saved to {models_dir}")

if __name__ == "__main__":
    data_path = os.path.join("ml", "data", "imdb_with_moods.csv")
    models_dir = os.path.join("ml", "saved_models")
    
    if os.path.exists(data_path):
        train_mood_model(data_path, models_dir)
    else:
        print(f"Error: labeled data not found at {data_path}")
