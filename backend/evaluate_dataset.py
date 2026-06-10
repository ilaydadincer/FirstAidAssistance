import requests
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report

API_URL = "http://localhost:3001/analyze-text"

test_cases = [
    ("What to do if Cuts?", "cuts-grazes"),
    ("How to cure Cuts?", "cuts-grazes"),
    ("what to apply on cuts?", "cuts-grazes"),
    ("how do you treat abrasions?", "cuts-grazes"),
    ("what to do if abrasions?", "cuts-grazes"),
    ("How do you treat Sting?", "insect-bites-stings"),
    ("What to do if you get a sting?", "insect-bites-stings"),
    ("How do you treat a sprain?", "fractures-sprains-strains"),
    ("what to do if i get a sprain?", "fractures-sprains-strains"),
    ("How do you treat a strain?", "fractures-sprains-strains"),
    ("what to do if i get a strain?", "fractures-sprains-strains"),
    ("How do you treat a mild Fever?", "fever"),
    ("fever", "fever"),
    ("How do you treat Abdonominal Pain?", "abdominal-pain"),
    ("How do you treat Choking?", "choking"),
    ("what to do if i get a Choke?", "choking"),
    ("How do you treat a wound?", "cuts-grazes"),
    ("what to do if i get a Wound?", "cuts-grazes"),
    ("How do you treat a Frost bite?", "frostbite"),
    ("How do you treat Heat Exhaustion?", "hyperthermia"),
    ("How do you treat Heat Stroke?", "hyperthermia"),
    ("How do you treat a Insect Bite?", "insect-bites-stings"),
    ("what to do if a insect bites me?", "insect-bites-stings"),
    ("How do you treat bleeding?", "severe-bleeding"),
    ("what to do if i get a Bleeding?", "severe-bleeding"),
    ("How do you treat a chemical burn?", "burns"),
    ("what to do if i get a Chemical Burn?", "burns"),
    ("How do you treat a Poison?", "poisoning"),
    ("How to cure Poisoning?", "poisoning"),
    ("How do you treat a seizure?", "seizure"),
    ("what to do if i get a seizure?", "seizure"),
    ("How do you treat a head Injury?", "head-injury"),
    ("what to do if i get a Head Injury?", "head-injury"),
    ("How do you treat Faint?", "unresponsive-breathing-normally"),
    ("How to cure Fainting?", "unresponsive-breathing-normally"),
    ("How do you treat a snake bite?", "snakebites"),
    ("i got bit by a snake", "snakebites"),
    ("How do you treat a dog bite?", "mammal-bites"),
    ("i got bit by a dog", "mammal-bites"),
    ("How do you treat a animal bite?", "mammal-bites"),
    ("How do you treat a Fracture?", "fractures-sprains-strains"),
    ("what to do if i get a Fracture?", "fractures-sprains-strains"),
]

results = []

for text, expected in test_cases:
    try:
        response = requests.post(API_URL, json={"text": text}, timeout=20)
        data = response.json()
        predicted = data.get("matchedTopic")
    except Exception as e:
        predicted = "error"

    results.append({
        "input": text,
        "expected": expected,
        "predicted": predicted,
        "correct": expected == predicted
    })

df = pd.DataFrame(results)
df.to_csv("dataset_evaluation_results.csv", index=False)

y_true = df["expected"]
y_pred = df["predicted"]
labels = sorted(list(set(y_true) | set(y_pred)))

metrics = {
    "Accuracy": accuracy_score(y_true, y_pred),
    "Macro Precision": precision_score(y_true, y_pred, average="macro", zero_division=0),
    "Macro Recall": recall_score(y_true, y_pred, average="macro", zero_division=0),
    "Macro F1-score": f1_score(y_true, y_pred, average="macro", zero_division=0),
    "Weighted F1-score": f1_score(y_true, y_pred, average="weighted", zero_division=0),
}

metrics_df = pd.DataFrame({
    "Metric": list(metrics.keys()),
    "Score": list(metrics.values()),
    "Percentage": [v * 100 for v in metrics.values()]
})

print(metrics_df)
print("\nClassification Report:")
print(classification_report(y_true, y_pred, zero_division=0))

metrics_df.to_csv("dataset_metrics.csv", index=False)

cm = confusion_matrix(y_true, y_pred, labels=labels)
cm_df = pd.DataFrame(cm, index=labels, columns=labels)
cm_df.to_csv("dataset_confusion_matrix.csv")

plt.figure(figsize=(8, 5))
plt.bar(metrics_df["Metric"], metrics_df["Percentage"])
plt.ylim(0, 100)
plt.ylabel("Score (%)")
plt.title("Dataset-Based Text Assistance Evaluation")
plt.xticks(rotation=20, ha="right")
plt.tight_layout()
plt.savefig("dataset_scores_chart.png", dpi=300)
plt.show()

plt.figure(figsize=(12, 10))
plt.imshow(cm, aspect="auto")
plt.title("Dataset-Based Confusion Matrix")
plt.xlabel("Predicted Topic")
plt.ylabel("Expected Topic")
plt.xticks(range(len(labels)), labels, rotation=90)
plt.yticks(range(len(labels)), labels)

for i in range(len(labels)):
    for j in range(len(labels)):
        if cm[i, j] != 0:
            plt.text(j, i, cm[i, j], ha="center", va="center")

plt.colorbar(label="Count")
plt.tight_layout()
plt.savefig("dataset_confusion_matrix_chart.png", dpi=300)
plt.show()