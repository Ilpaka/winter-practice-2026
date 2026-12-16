"""Normalize the two teacher CSVs without inventing timestamps."""
import argparse
import csv
from datetime import datetime
from pathlib import Path

SOURCE = (
    "request_id", "created_at", "name", "email", "direction",
    "source_medium", "utm_campaign", "status",
)
OUTPUT = (*SOURCE[:5], "utm_source", "utm_medium", *SOURCE[6:])
STAMP = "%Y-%m-%d %H:%M:%S"


def clean_text(text):
    return " ".join("".join(c for c in text if ord(c) >= 32 and ord(c) != 127).split())


def transform(path):
    clean, issues = [], []
    seen = set()
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream)
        if tuple(next(reader, [])) != SOURCE:
            raise ValueError(f"{path}: неожиданная структура исходника")
        for line, row in enumerate(reader, 2):
            if len(row) != len(SOURCE):
                raise ValueError(f"{path}:{line}: неверное количество столбцов")
            request_id, stamp, name, email, direction, labels, campaign, status = map(clean_text, row)
            if not request_id or request_id in seen:
                raise ValueError(f"{path}:{line}: пустой или повторяющийся request_id")
            seen.add(request_id)
            source, separator, medium = labels.lower().partition("|")
            source, medium = source.strip(), medium.strip()
            if not separator or not source or not medium or "|" in medium:
                raise ValueError(f"{path}:{line}: неверное поле source_medium")
            try:
                stamp = datetime.strptime(stamp, STAMP).strftime("%d.%m.%Y %H:%M:%S")
            except ValueError:
                issues.append((request_id, "created_at", stamp, "invalid_date"))
                stamp = "#VALUE!"
            if source == "tg":
                source = "telegram"
            clean.append((request_id, stamp, name, email, direction, source, medium,
                          campaign.lower(), status.lower()))
    return clean, issues


def write_csv(path, columns, rows):
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(columns)
        writer.writerows(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("issues", type=Path)
    args = parser.parse_args()
    cleaned, errors = transform(args.input)
    write_csv(args.output, OUTPUT, cleaned)
    write_csv(args.issues, ("request_id", "field", "original_value", "reason"), errors)
