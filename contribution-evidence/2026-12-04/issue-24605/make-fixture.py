"""Generate the 242 synthetic Markdown files used in Cherry Studio issue #24605.

Usage: python make-fixture.py NEW_DIRECTORY
Import the files with delimiter chunking, separator \\n\\n, size 87 and overlap 0.
"""
import argparse
from pathlib import Path


def paragraph(index):
    terms = "桂枝汤" if index % 32 == 0 else ""
    if index == 1:
        terms += " 白芍药"
    if index == 41147:
        terms += " 白芍"
    if index == 82295:
        terms += " 桂枝汤 白芍"
    prefix = f"KBQA{index:05d} 示例条目 {terms}。"
    return prefix + ("记录公开样例的检索结果供核对" * 11)[: 88 - len(prefix)]


def documents():
    offset = 0
    for file_number in range(1, 243):
        count = 341 if file_number <= 16 else 340
        text = "\n\n".join(paragraph(i) for i in range(offset, offset + count))
        yield f"sample-{file_number:03d}.md", text.encode("utf-8")
        offset += count
    assert offset == 82296


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    directory = parser.parse_args().directory
    directory.mkdir(parents=True, exist_ok=False)
    for name, content in documents():
        (directory / name).write_bytes(content)
    print("Created 242 Markdown files with 82,296 marked paragraphs.")
