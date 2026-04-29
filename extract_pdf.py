import pdfplumber
import os

BASE = r"c:\Users\marci\Desktop\Gerenciamento de risco\app-spda\docs"

pdfs = [
    ("NBR5419-2 - 2026.pdf", "nbr2_text.txt"),
    ("Análise de Risco e Frequência de Danos conforme a NBR 5419-22026 - Casos Práticos.pdf", "casos_text.txt"),
]

for pdf_name, out_name in pdfs:
    pdf_path = os.path.join(BASE, pdf_name)
    out_path = os.path.join(BASE, out_name)
    print(f"\n{'='*60}")
    print(f"Extraindo: {pdf_name}")
    print(f"{'='*60}")
    with pdfplumber.open(pdf_path) as pdf:
        total = len(pdf.pages)
        print(f"Total de páginas: {total}")
        all_text = []
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if text:
                all_text.append(f"\n--- PÁGINA {i+1} ---\n{text}")
        full = "\n".join(all_text)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(full)
        print(f"Salvo em: {out_path} ({len(full)} chars)")

print("\nExtração concluída!")
